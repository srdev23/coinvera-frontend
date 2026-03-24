import mongoose from 'mongoose';
import { Schema } from 'mongoose';

const PasswordResetSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  resetToken: {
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
    expires: 3600, // Auto-delete after 1 hour (in seconds)
  },
});

export const PasswordReset = mongoose.models.PasswordReset || mongoose.model('PasswordReset', PasswordResetSchema);
