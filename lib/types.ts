// Common types used across payment components

export type PaymentNetwork = "solana" | "bsc" | "tron"

export type PlanLevel = "free" | "pro" | "advanced"

export type PaymentToken = "SOL" | "BNB" | "TRX" | "USDC" | "USDT"

export interface NetworkInfo {
  name: string
  tokens: PaymentToken[]
  icon: string
  explorerUrl: string
  token_addresses: {
    [key: string]: string
  }
  rpcUrl: string
  receiverAddress: string
  receiverPrivateKey: string
}
export interface PlanInfo {
  id: string,
  name: string,
  popular: boolean,
  description: string,
  features: string[],
  price: number,
  rateLimit: number,
  totalCredits: number,
  webhookLimit: number,
  windowMs: string,
}

export interface PaymentDetails {
  plan: PlanInfo
  network: NetworkInfo
  token: PaymentToken
  amount: string
}

export type RefHistory = {
  id: number,
  email: string,
  plan: PlanLevel,
  status: boolean,
  earning: number,
  date: Date
}

export type PaymentStatus = "pending" | "detected" | "processing" | "confirmed" | "failed"
