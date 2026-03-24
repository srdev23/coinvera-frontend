import { PaymentExpireTime } from '@/lib/utils';
import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true,
  },
  planId: {
    type: String,
    enum: ['free', 'pro', 'advanced'],
    required: true,
  },
  paymentId: {
    type: String,
    required: true,
    unique: true,
  },
  chain: {
    type: String,
    enum: ['solana', 'bsc', 'tron'],
    required: true,
  },
  walletAddress: {
    type: String,
    required: true,
  },
  privateKey: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'detected', 'processing', 'confirmed', 'failed'],
    default: 'pending',
  },
  transactions: [{
    txHash: String,
    type: {
      type: String,
      enum: ['deposit', 'deposit_fee', 'withdraw_token', 'withdraw'],
    },
    amount: Number,
    currency: String,
    timestamp: Date,
  }],
  createdAt: {
    type: Date,
    default: Date.now,
    expires: PaymentExpireTime, // Auto-delete after 24 hours (in seconds)
  },
});

export default mongoose.models.Payment || mongoose.model('Payment', PaymentSchema);
