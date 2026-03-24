import mongoose from 'mongoose';
import { Schema } from 'mongoose';

const PendingUserSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  referrer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  verificationToken: {
    type: String,
    required: true,
  },
  tokenExpires: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // Auto-delete after 24 hours (in seconds)
  },
});

export const PendingUser = mongoose.models.PendingUser || mongoose.model('PendingUser', PendingUserSchema);
