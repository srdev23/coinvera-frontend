import { clsx, type ClassValue } from "clsx";
import { randomBytes } from 'crypto';
import { getWtokenPrice } from "./price-service"
import type { NetworkInfo, PaymentNetwork, PaymentToken, PlanInfo, PlanLevel } from "./types"
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
const windowMs: "minute" | "hour" | "day" = "minute";

export const PaymentExpireTime = 3600 // 1hr
export const ReferralFeeRate = 0.2 //20%
export const MinWithdrawAmount = 4; //$10
export const logoLink = "https://static.coinvera.io/favicon.png";
export const PLAN_INFO: Record<PlanLevel, PlanInfo> = {
  free: {
    id: "free",
    name: "Free",
    popular: false,
    description: "For personal projects and testing",
    features: [
      "10,000 Credits Per Month",
      "RPS: 1 | RPM: 60",
      "Batch Requests Limit: 1",
      "WebSocket Batch Requests: 1",
      "Global Shared Nodes",
      "Pump.fun: Yes",
      "Moonshot: Yes",
      "Raydium All Pools: Yes",
      "Meteora All pools: Yes",
      "WSS Trade Subsription: Yes",
      "WSS Price Subscription: Yes",
    ],
    price: 0,
    rateLimit: 60,
    totalCredits: 10000,
    webhookLimit: 5,
    windowMs,
  },
  pro: {
    id: "pro",
    name: "Pro",
    popular: true,
    description: "For small to medium businesses",
    features: [
      "500,000 Credits Per Month",
      "RPS: 20 | RPM: 500",
      "Batch Requests Limit: 10",
      "WebSocket Batch Requests: 5",
      "Global Dedicated Nodes",
      "Pump.fun: Yes",
      "Moonshot: Yes",
      "Raydium All Pools: Yes",
      "Meteora All pools: Yes",
      "WSS Trade Subsription: Yes",
      "WSS Price Subscription: Yes",
    ],
    price: 99,
    rateLimit: 500,
    totalCredits: 500000,
    webhookLimit: 10,
    windowMs,
  },
  advanced: {
    id: "advanced",
    name: "Advanced",
    popular: false,
    description: "For large enterprises",
    features: [
      "2,000,000 Credits Per Month",
      "RPS: 60 | RPM: 1500",
      "Batch Requests Limit: 20",
      "WebSocket Batch Requests: 10",
      "Global Private Nodes",
      "Pump.fun: Yes",
      "Moonshot: Yes",
      "Raydium All Pools: Yes",
      "Meteora All pools: Yes",
      "WSS Trade Subsription: Yes",
      "WSS Price Subscription: Yes",
    ],
    price: 299,
    rateLimit: 1500,
    totalCredits: 2000000,
    webhookLimit: 20,
    windowMs,
  },
};

const SOL_RPC_URL = process.env.NEXT_PUBLIC_SOL_RPC_URL || 'https://api.mainnet-beta.solana.com'
const BSC_RPC_URL = process.env.NEXT_PUBLIC_BSC_RPC_URL || 'https://bsc-dataseed1.binance.org'
const TRON_RPC_URL = process.env.NEXT_PUBLIC_TRON_RPC_URL || 'https://api.trongrid.io'

const SOL_RECEIVER_ADDRESS = process.env.NEXT_PUBLIC_SOL_RECEIVER_ADDRESS || ""
const BSC_RECEIVER_ADDRESS = process.env.NEXT_PUBLIC_BSC_RECEIVER_ADDRESS || ""
const TRON_RECEIVER_ADDRESS = process.env.NEXT_PUBLIC_TRON_RECEIVER_ADDRESS || ""

const SOL_RECEIVER_PRIVATE_KEY = process.env.SOL_RECEIVER_PRIVATE_KEY || ""
const BSC_RECEIVER_PRIVATE_KEY = process.env.BSC_RECEIVER_PRIVATE_KEY || ""
const TRON_RECEIVER_PRIVATE_KEY = process.env.TRON_RECEIVER_PRIVATE_KEY || ""

// Network configurations
export const networks: Record<PaymentNetwork, NetworkInfo> = {
  solana: {
    name: "Solana",
    tokens: ["SOL", "USDC", "USDT"],
    icon: "/sol-icon.svg?height=24&width=24",
    explorerUrl: "https://explorer.solana.com/tx/",
    token_addresses: {
      SOL: 'So11111111111111111111111111111111111111112',
      USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
      // USDT: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
      USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      // USDC: 'Gh9ZwEmdLJ8DscKNTkTqPbNwLNNBjuSzaG9Vp2KGtKJr',
    },
    rpcUrl: SOL_RPC_URL,
    receiverAddress: SOL_RECEIVER_ADDRESS,
    receiverPrivateKey: SOL_RECEIVER_PRIVATE_KEY,
  },
  bsc: {
    name: "BSC",
    tokens: ["BNB", "USDC", "USDT"],
    icon: "/bnb-icon.svg?height=24&width=24",
    explorerUrl: "https://bscscan.com/tx/",
    token_addresses:  {
      BNB: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
      // USDT: '0x84b9B910527Ad5C03A9Ca831909E21e236EA7b06',
      USDT: '0x55d398326f99059fF775485246999027B3197955',
      // USDC: '0x84b9B910527Ad5C03A9Ca831909E21e236EA7b06',
      USDC: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    },
    rpcUrl: BSC_RPC_URL,
    receiverAddress: BSC_RECEIVER_ADDRESS,
    receiverPrivateKey: BSC_RECEIVER_PRIVATE_KEY,
  },
  tron: {
    name: "TRON",
    tokens: ["TRX", "USDC", "USDT"],
    icon: "/tron-icon.svg?height=24&width=24",
    explorerUrl: "https://tronscan.org/#/transaction/",
    token_addresses: {
      TRON: 'TNUC9Qb1rRpS5CbWLmNMxXBjyFoydXjWFR',
      USDT: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
      // USDT: 'TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf',
      USDC: 'TEkxiTehnzSmSe2XqrBj4w32RUN966rdz8',
      // USDC: 'TXYZopYRdj2D9XRtbG411XZZ3kM5VkAeBf',
    },
    rpcUrl: TRON_RPC_URL,
    receiverAddress: TRON_RECEIVER_ADDRESS,
    receiverPrivateKey: TRON_RECEIVER_PRIVATE_KEY,
  },
}

// Calculate token amount based on plan price and token type
export function calculateTokenAmount(plan: PlanInfo, token: PaymentToken): number {
  if (!plan) return 0

  switch (token) {
    case "USDC":
    case "USDT":
      return plan.price
    case "SOL":
      const wsolPrice = getWtokenPrice('solana');
      return Number((plan.price / wsolPrice).toFixed(4))
    case "BNB":
      const wbnbPrice = getWtokenPrice('bsc');
      return Number((plan.price / wbnbPrice).toFixed(4))
    case "TRX":
      const wtronPrice = getWtokenPrice('tron');
      return Number((plan.price * wtronPrice).toFixed(4))
    default:
      return plan.price;
  }
}

export function generateApiKey(): string {
  return randomBytes(20).toString('hex'); // Generates a 40-character hex string
}

// Payment method availability utilities
export function isWalletPaymentEnabled(): boolean {
  const value = process.env.NEXT_PUBLIC_PAYMENT_CONNECT_WALLET;
  // Default to enabled if not set
  return value === 'enabled' || value === undefined;
}

export function isManualPaymentEnabled(): boolean {
  const value = process.env.NEXT_PUBLIC_PAYMENT_MANUAL_WALLET;
  // Default to enabled if not set
  return value === 'enabled' || value === undefined;
}

export function getAvailablePaymentMethods(): Array<'wallet' | 'crypto'> {
  const methods: Array<'wallet' | 'crypto'> = [];
  
  if (isWalletPaymentEnabled()) {
    methods.push('wallet');
  }
  
  if (isManualPaymentEnabled()) {
    methods.push('crypto');
  }
  
  return methods;
}

export function getDefaultPaymentMethod(): 'wallet' | 'crypto' | null {
  const availableMethods = getAvailablePaymentMethods();
  return availableMethods.length > 0 ? availableMethods[0] : null;
}
