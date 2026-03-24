import TronWeb from 'tronweb';
import Payment from '@/models/Payment';
import { networks, PaymentExpireTime } from '@/lib/utils';
import { upgradePlan } from './paymentService';
import { sleep } from 'tronweb/utils';

const TRON_PRIVATEKEY = process.env.TRON_PRIVATEKEY as string;
const feeLimit = 1000000;
// Initialize TronWeb
const getTronWeb = () => {
  const fullNode = networks.tron.rpcUrl;
  const solidityNode = networks.tron.rpcUrl;
  const eventServer = networks.tron.rpcUrl;
  return new TronWeb.TronWeb(
    fullNode,
    solidityNode,
    eventServer,
    TRON_PRIVATEKEY
  )
};

// Generate a new Tron wallet
export const generateWallet = async () => {
  const tronWeb = getTronWeb();
  const account = await tronWeb.createAccount();
  
  return {
    publicKey: account.address.base58,
    privateKey: account.privateKey,
  };
};

// Check TRX balance
export const checkNativeBalance = async (address: string) => {
  const tronWeb = getTronWeb();
  const balanceInSun = await tronWeb.trx.getBalance(address);
  return Number(balanceInSun / 1e6); // Convert from SUN to TRX
};

// Check token balance (USDT, USDC)
export const checkTokenBalance = async (address: string, tokenAddress: string) => {
  const tronWeb = getTronWeb();
  tronWeb.setAddress(address);
  const contract = await tronWeb.contract().at(tokenAddress);
  
  try {
    const balance = await contract.balanceOf(address).call();
    const decimals = await contract.decimals().call();
    return Number(balance) / Math.pow(10, Number(decimals));
  } catch (error) {
    console.error('Error checking token balance:', error);
    return 0;
  }
};

// Deposit TRX for fee
const depositFee = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== "detected") {
    throw new Error("Payment not found or not in pending status");
  }

  const receiverAddress = payment.walletAddress;
  const tronWeb = getTronWeb();
  // Check balance
  const trxBalance = await tronWeb.trx.getBalance(tronWeb.defaultAddress.base58);
  console.log('TRX balance:', trxBalance, tronWeb.defaultAddress.base58);
  const transferAmount = feeLimit;
  if (trxBalance <= transferAmount) {
    throw new Error("No balance to deposit fee");
  }

  const tx = await tronWeb.trx.sendTransaction(
    receiverAddress,
    transferAmount
  );

  if (!tx.result)
    throw new Error("Failed to deposit fee");

  // Update payment record
  payment.transactions.push({
    txHash: tx.txid,
    type: "deposit_fee",
    amount: transferAmount / 1e6,
    currency: "TRX",
    timestamp: new Date(),
  });
  payment.status = "processing";
  payment.updatedAt = new Date();
  await payment.save();
};


// Withdraw funds to main wallet
export const withdrawFunds = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== 'processing') {
    throw new Error('Payment not found or not in pending status');
  }

  const tronWeb = getTronWeb();
  // Set the private key of the payment wallet
  tronWeb.setPrivateKey(payment.privateKey);
  
  const receiverAddress = networks.tron.receiverAddress;
  const currency = payment.currency.toUpperCase();
  const transactions = [];
  
  // Check token balances
  if(currency === "TRX"){
    // Check and transfer TRX
    // const trxBalance = await tronWeb.trx.getBalance(payment.walletAddress);
    // Leave some TRX for fees
    const transferAmount = payment.amount * 1000000;

    
    const tx = await tronWeb.trx.sendTransaction(
      receiverAddress,
      transferAmount
    );
    
    if (!tx.result)
      throw new Error('TRX transfer transaction failed');
    transactions.push({
      txHash: tx.txid,
      type: 'withdraw',
      amount: transferAmount / 1e6,
      currency: 'TRX',
      timestamp: new Date(),
    });
  }
  else if(currency === "USDT" || currency === "USDC"){
    const tokenContract = await tronWeb.contract().at(networks.tron.token_addresses[currency]);
    const tokenBalance = await tokenContract.balanceOf(payment.walletAddress).call();
    
    const tx = await tokenContract.transfer(
      receiverAddress,
      tokenBalance
    ).send();
    transactions.push({
      txHash: tx,
      type: 'withdraw_token',
      amount: Number(tokenBalance) / 10 ** 6, // Assuming 6 decimals for USDT on Tron
      currency,
      timestamp: new Date(),
    });
  }else {
    throw new Error("Invalid currency");
  }
  
  // Update payment record
  payment.transactions.push(...transactions);
  payment.status = 'confirmed';
  payment.updatedAt = new Date();
  await payment.save();
};

// Monitor for incoming payments
export const monitorPayment = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== "pending") {
    return null;
  }

  const intervalId = setInterval(async () => {
    try {
      const address = payment.walletAddress;
      const expectedAmount = payment.amount;
      const currency = payment.currency.toUpperCase();

      let receivedAmount = 0;

      if (currency === "TRX") {
        receivedAmount = await checkNativeBalance(address);
      } else if (currency === "USDT" || currency === "USDC") {
        receivedAmount = await checkTokenBalance(
          address,
          networks.tron.token_addresses[currency]
        );
      } else {
        throw new Error(`Unsupported currency: ${currency}`);
      }
      // console.log(receivedAmount, expectedAmount);

      if (Date.now() > payment.createdAt.getTime() + PaymentExpireTime * 1000) {
        clearInterval(intervalId);
        payment.status = "failed";
        await payment.save();
      }
      if (receivedAmount >= expectedAmount) {
        clearInterval(intervalId);
        // Record the deposit transaction
        payment.transactions.push({
          txHash: "deposit_detected", // We don't have the actual tx hash here
          type: "deposit",
          amount: receivedAmount,
          currency,
          timestamp: new Date(),
        });
        payment.status = "detected";
        await payment.save();

        // Deposit fee
        await depositFee(paymentId);
        await sleep(5000);
        // Withdraw funds to main wallet
        await withdrawFunds(paymentId);
        await upgradePlan(paymentId);
      }
    } catch (error) {
      console.error("TRON monitoring error:", error);
    }
  }, 1000 * 10);
};
