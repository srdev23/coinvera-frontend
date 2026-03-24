import {
  Connection,
  Keypair,
  PublicKey,
  Transaction,
  SystemProgram,
  sendAndConfirmTransaction,
  ComputeBudgetProgram,
} from "@solana/web3.js";
import { createCloseAccountInstruction, createTransferCheckedInstruction, getAssociatedTokenAddressSync } from "@solana/spl-token";
import { networks } from "@/lib/utils";
import Payment from "@/models/Payment";
import bs58 from "bs58";
import { sleep } from "tronweb/utils";
import { PaymentExpireTime } from "../utils";
import { upgradePlan } from "./paymentService";

const SOL_PRIVATEKEY = process.env.SOL_PRIVATEKEY as string;
const FEE_AMOUNT = 1000000;
const UNIT_LIMIT = 90000;
const UNIT_PRICE = 500000;

const getFeePayer = () => {
  const feePayer = Keypair.fromSecretKey(
    Buffer.from(bs58.decode(SOL_PRIVATEKEY))
  );
  return feePayer;
};

// Initialize Solana connection
const getConnection = () => {
  return new Connection(networks.solana.rpcUrl, "confirmed");
};

// Generate a new Solana wallet
export const generateWallet = () => {
  const keypair = Keypair.generate();
  return {
    publicKey: keypair.publicKey.toString(),
    privateKey: Buffer.from(keypair.secretKey).toString("hex"),
  };
};

// Check balance of a wallet
const checkNativeBalance = async (publicKey: string) => {
  const connection = getConnection();
  const pubKey = new PublicKey(publicKey);
  const balance = await connection.getBalance(pubKey);
  return balance / 10 ** 9; // Convert lamports to SOL
};

// Check token balance (USDT, USDC)
const checkTokenBalance = async (address: string, tokenAddress: string) => {
  try {
    const connection = getConnection();
    const addressPublicKey = new PublicKey(address);
    const tokenAddressPublicKey = new PublicKey(tokenAddress);
    const tokenAccount = getAssociatedTokenAddressSync(
      tokenAddressPublicKey,
      addressPublicKey
    );
    const balance = await connection.getTokenAccountBalance(tokenAccount);
    const tokenBalance = balance.value.uiAmount;
    if (!tokenBalance) return 0;
    return tokenBalance;
  } catch (error) {
    return 0;
  }
};

// Deposit SOL for fee
const depositFee = async (paymentId: string) => {
  try {
    const payment = await Payment.findOne({ paymentId });
    if (!payment || payment.status !== "detected") {
      throw new Error("Payment not found or not in pending status");
    }

    const connection = getConnection();
    const fromPubkey = getFeePayer().publicKey;
    const toPubkey = new PublicKey(payment.walletAddress);
    const lamports = FEE_AMOUNT;
    // Check balance
    const balance = await connection.getBalance(getFeePayer().publicKey);
    if (balance <= lamports) {
      throw new Error("No balance to deposit fee");
    }

    // Create and send transaction
    const transaction = new Transaction().add(
      ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: UNIT_PRICE,
      }),
      ComputeBudgetProgram.setComputeUnitLimit({
        units: UNIT_LIMIT,
      }),
      SystemProgram.transfer({
        fromPubkey,
        toPubkey,
        lamports,
      })
    );

    const signature = await sendAndConfirmTransaction(connection, transaction, [
      getFeePayer(),
    ]);

    // Update payment record
    payment.transactions.push({
      txHash: signature,
      type: "deposit_fee",
      amount: FEE_AMOUNT / 10 ** 9,
      currency: "SOL",
      timestamp: new Date(),
    });
    payment.status = "processing";
    payment.updatedAt = new Date();
    await payment.save();
  } catch (error) {
    console.error("Solana depositing fee error:", error);
    throw error;
  }
};

// Withdraw funds to main wallet
const withdrawFunds = async (paymentId: string) => {
  try {
    const payment = await Payment.findOne({ paymentId });
    if (!payment || payment.status !== "processing") {
      throw new Error("Payment not found or not in pending status");
    }

    const connection = getConnection();
    const fromKeypair = Keypair.fromSecretKey(
      Buffer.from(payment.privateKey, "hex")
    );
    const toPublicKey = new PublicKey(networks.solana.receiverAddress);
    const expectedAmount = payment.amount;
    const currency = payment.currency.toUpperCase();
    const transferTxn = new Transaction().add(
      ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: UNIT_PRICE,
      }),
      ComputeBudgetProgram.setComputeUnitLimit({
        units: UNIT_LIMIT,
      })
    )
    const balance = await connection.getBalance(fromKeypair.publicKey);
    transferTxn.add(
      SystemProgram.transfer({
        fromPubkey: fromKeypair.publicKey,
        toPubkey: toPublicKey,
        lamports: balance - UNIT_LIMIT * UNIT_PRICE / 10 ** 6 - 5000,
      })
    );

    if(currency === "SOL"){}
    else if(currency === "USDT" || currency === "USDC"){
      const tokenAddress = networks.solana.token_addresses[currency];
      const mint = new PublicKey(tokenAddress);
      const fromAta = getAssociatedTokenAddressSync(
        mint,
        fromKeypair.publicKey
      );
      const toAta = getAssociatedTokenAddressSync(
        mint,
        toPublicKey
      );
      const tokenBalance = await checkTokenBalance(fromKeypair.publicKey.toString(), tokenAddress);

      transferTxn.add(
        createTransferCheckedInstruction(
          fromAta,
          mint,
          toAta,
          fromKeypair.publicKey,
          tokenBalance * 10 ** 6,
          6
        ),
        createCloseAccountInstruction(
          fromAta,
          toPublicKey,
          fromKeypair.publicKey,
        )
      );
      
    }else{
      throw new Error("Invalid currency");
    }
    
    const signature = await sendAndConfirmTransaction(connection, transferTxn, [
      fromKeypair,
    ]);

    // Update payment record
    payment.transactions.push({
      txHash: signature,
      type: "withdraw",
      amount: expectedAmount,
      currency,
      timestamp: new Date(),
    });
    payment.status = "confirmed";
    payment.updatedAt = new Date();
    await payment.save();
  } catch (error) {
    console.error("Solana withdrawal error:", error);
    throw error;
  }
};

// Monitor for incoming payments
export const monitorPayment = async (paymentId: string) => {
  const payment = await Payment.findOne({ paymentId });
  if (!payment || payment.status !== "pending") {
    return null;
  }

  const intervalId = setInterval(async() => {
    try {
      const address = payment.walletAddress;
      const expectedAmount = payment.amount;
      const currency = payment.currency.toUpperCase();
      
      let receivedAmount = 0;
      
      if (currency === 'SOL') {
        receivedAmount = await checkNativeBalance(address);
      } else if (currency === 'USDT' || currency === 'USDC') {
        receivedAmount = await checkTokenBalance(address, networks.solana.token_addresses[currency]);
      } else {
        throw new Error(`Unsupported currency: ${currency}`);
      }

      if(Date.now() > payment.createdAt.getTime() + PaymentExpireTime * 1000) {
        clearInterval(intervalId);
        payment.status = 'failed';
        await payment.save();
      }

      if (receivedAmount >= expectedAmount) {
        clearInterval(intervalId);
        // Record the deposit transaction
        payment.transactions.push({
          txHash: 'deposit_detected', // We don't have the actual tx hash here
          type: 'deposit',
          amount: receivedAmount,
          currency,
          timestamp: new Date(),
        });
        payment.status = 'detected';
        await payment.save();

        // Deposit fee
        await depositFee(paymentId);
        await sleep(5000);
        // Withdraw funds to main wallet
        await withdrawFunds(paymentId);
        await upgradePlan(paymentId);
      }
    } catch (error) {
      console.error("Solana monitoring error:", error);
    }
  }, 1000 * 10);
};
