import { v4 as uuidv4 } from "uuid";
import * as solanaService from "./solanaService";
import * as bscService from "./bscService";
import * as tronService from "./tronService";
import dbConnect from "../mongodb";
import Payment from "@/models/Payment";
import User from "@/models/User";
import { PLAN_INFO, ReferralFeeRate } from "../utils";
import { PlanLevel } from "../types";

// Create a new payment
export const createPayment = async (
  planId: PlanLevel,
  userId: string,
  chain: string,
  amount: number,
  currency: string
) => {
  await dbConnect();

  let wallet;

  // Generate wallet based on chain
  switch (chain) {
    case "solana":
      wallet = solanaService.generateWallet();
      break;
    case "bsc":
      wallet = bscService.generateWallet();
      break;
    case "tron":
      wallet = await tronService.generateWallet();
      break;
    default:
      throw new Error(`Unsupported chain: ${chain}`);
  }

  const paymentId = uuidv4();

  // Create payment record
  const payment = new Payment({
    userId,
    planId,
    paymentId,
    chain,
    walletAddress: wallet.publicKey,
    privateKey: wallet.privateKey,
    amount,
    currency,
    status: "pending",
  });

  await payment.save();
  monitorPayments(chain, paymentId);
  return {
    paymentId,
    walletAddress: wallet.publicKey,
    amount,
    currency,
    chain,
  };
};

// Check payment status
export const checkPaymentStatus = async (paymentId: string) => {
  await dbConnect();

  const payment = await Payment.findOne({ paymentId });
  if (!payment) {
    throw new Error("Payment not found");
  }

  return payment.status;
};

export const upgradePlan = async (paymentId: string) => {
  await dbConnect();

  const payment = await Payment.findOne({ paymentId });
  if (!payment) {
    throw new Error("Payment not found");
  }
  const user: User|null = await User.findById(payment.userId);

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  await upgradePlanDetail(user, payment.planId);
}

export async function upgradePlanDetail(user: User, level: PlanLevel){
  const to_t = new Date();
  to_t.setMonth(to_t.getMonth() + 1);
  user.plan.level = level;
  user.plan.credits = PLAN_INFO[level].totalCredits,
  user.plan.to_t = to_t;
  user.plan.history.push({
    level,
    update_t: new Date()
  })
  await user.save();

  if(user.referrer){
    const referrer: User|null = await User.findById(user.referrer);
    if(referrer){
      referrer.balance += PLAN_INFO[level].price * ReferralFeeRate;
      await referrer.save();
    }
  }
}

// Monitor payments
const monitorPayments = async (chain: string, paymentId: string) => {
  switch (chain) {
    case "solana":
      await solanaService.monitorPayment(paymentId);
      break;
    case "bsc":
      await bscService.monitorPayment(paymentId);
      break;
    case "tron":
      await tronService.monitorPayment(paymentId);
      break;
  }
};
