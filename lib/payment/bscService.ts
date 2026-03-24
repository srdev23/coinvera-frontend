import { ethers } from "ethers";
import { networks, PaymentExpireTime } from "@/lib/utils";
import Payment from "@/models/Payment";
import { upgradePlan } from "./paymentService";
import { sleep } from "tronweb/utils";

const BSC_PRIVATEKEY = process.env.BSC_PRIVATEKEY as string;
// ERC20 ABI for token transfers
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 value) returns (bool)",
  "function decimals() view returns (uint8)",
];

const gasLimit = 21000; // Standard gas limit for a simple transfer

const getFeePayerWallet = (provider: ethers.JsonRpcProvider) => {
  const wallet = new ethers.Wallet(BSC_PRIVATEKEY, provider);
  return wallet;
};

// Initialize provider
const getProvider = () => {
  return new ethers.JsonRpcProvider(networks.bsc.rpcUrl);
};

// Generate a new BSC wallet
export const generateWallet = () => {
  const wallet = ethers.Wallet.createRandom();
  return {
    publicKey: wallet.address,
    privateKey: wallet.privateKey,
  };
};

// Check native token (BNB) balance
export const checkNativeBalance = async (address: string) => {
  const provider = getProvider();
  const balance = await provider.getBalance(address);
  return parseFloat(ethers.formatEther(balance));
};

// Check token balance (USDT, USDC)
export const checkTokenBalance = async (
  address: string,
  tokenAddress: string
) => {
  const provider = getProvider();
  const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, provider);
  const decimals = await tokenContract.decimals();
  const balance = await tokenContract.balanceOf(address);
  return parseFloat(ethers.formatUnits(balance, decimals));
};

// Deposit BNB for fee
const depositFee = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== "detected") {
    throw new Error("Payment not found or not in pending status");
  }

  const receiverAddress = payment.walletAddress;
  const provider = getProvider();
  const wallet = getFeePayerWallet(provider);

  const gasPrice = (await provider.getFeeData()).gasPrice;
  const gasCost = Number(gasPrice) * gasLimit;
  // Check balance
  const nativeBalance = await provider.getBalance(wallet.address);
  const transferAmount = 3 * gasCost;
  if (nativeBalance <= transferAmount) {
    throw new Error("No balance to deposit fee");
  }

  const tx = await wallet.sendTransaction({
    to: receiverAddress,
    value: transferAmount,
    gasLimit,
    gasPrice,
  });

  await tx.wait();

  // Update payment record
  payment.transactions.push({
    txHash: tx.hash,
    type: "deposit_fee",
    amount: parseFloat(ethers.formatEther(transferAmount)),
    currency: "BNB",
    timestamp: new Date(),
  });
  payment.status = "processing";
  payment.updatedAt = new Date();
  await payment.save();
};

// Withdraw funds to main wallet
export const withdrawFunds = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== "processing") {
    throw new Error("Payment not found or not in pending status");
  }

  const provider = getProvider();
  const wallet = new ethers.Wallet(payment.privateKey, provider);
  const receiverAddress = networks.bsc.receiverAddress;
  const currency = payment.currency.toUpperCase();

  const transactions = [];
  if(currency === "USDT" || currency === "USDC"){
    const tokenContract = new ethers.Contract(
      networks.bsc.token_addresses[currency],
      ERC20_ABI,
      wallet
    );
    const tokenDecimals = await tokenContract.decimals();
    const tokenBalance = await tokenContract.balanceOf(wallet.address);
    // console.log(receiverAddress, tokenBalance);
    // Create and send transaction
    const tokenTransferTxn = await tokenContract.transfer(
      receiverAddress,
      tokenBalance
    );
    await tokenTransferTxn.wait();
    transactions.push({
      txHash: tokenTransferTxn.hash,
      type: "withdraw_token",
      amount: parseFloat(ethers.formatUnits(tokenBalance, tokenDecimals)),
      currency,
      timestamp: new Date(),
    });
  }
  const bnbBalance = await provider.getBalance(wallet.address);
  const gasPrice = (await provider.getFeeData()).gasPrice;
  const gasCost = Number(gasPrice) * gasLimit;
  const transferAmount = bnbBalance - BigInt(gasCost);

  const bnbTransferTxn = await wallet.sendTransaction({
    to: receiverAddress,
    value: transferAmount,
    gasLimit,
    gasPrice,
  });

  await bnbTransferTxn.wait();

  transactions.push({
    txHash: bnbTransferTxn.hash,
    type: "withdraw",
    amount: parseFloat(ethers.formatEther(transferAmount)),
    currency: "BNB",
    timestamp: new Date(),
  });

  // Update payment record
  payment.transactions.push(...transactions);
  payment.status = "confirmed";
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

      if (currency === "BNB") {
        receivedAmount = await checkNativeBalance(address);
      } else if (currency === "USDT" || currency === "USDC") {
        receivedAmount = await checkTokenBalance(
          address,
          networks.bsc.token_addresses[currency]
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
      console.error("BSC monitoring error:", error);
    }
  }, 1000 * 10);
};
