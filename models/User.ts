// models/User.ts
import mongoose, { ObjectId } from "mongoose";
import bcrypt from "bcryptjs";
import { PaymentNetwork, PlanLevel } from "@/lib/types";

interface Plan {
  apiKey: string;
  level: PlanLevel;
  credits: number;
  from_t: Date;
  to_t: Date
  history: {level: PlanLevel, update_t: Date}[]
}
  
interface User extends mongoose.Document {
  name: string;
  email: string;
  password: string;
  referrer: ObjectId;
  balance: number;
  withdrawal: { network: PaymentNetwork, receipient: string, amount: number, state: "pending"|"completed", date: Date }[]
  role: 'user' | 'admin';
  plan: Plan;
  webhookData: {
    account: string, mint: string, url: string,
  }[],
  createdAt: Date;
  isValidPassword: (password: string) => Promise<boolean>;
}

const UserSchema = new mongoose.Schema<User>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true,
    validate: {
      validator: (v: string) =>
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(v),
      message: (props: any) => `${props.value} is not a valid email address!`,
    }
  },
  password: { type: String, default: "" },
  referrer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  balance: { type: Number, default: 0 },
  withdrawal: [{
    network: { type: String, enum: ["solana", "bsc", "tron"] },
    receipient: { type: String },
    amount: { type: Number },
    state: { type: String, enum: ["pending", "completed"], default: "pending" },
    date: { type: Date }
  }],
  role: { type: String, enum: ["user", "admin"], default: "user" },
  plan: {
    apiKey: { type: String, required: true, unique: true },
    level: { type: String, enum: ["free", "pro", "advanced"], default: "free" },
    credits: { type: Number, default: 0 },
    from_t: { type: Date, default: Date.now },
    to_t: { type: Date, default: Date.now },
    history: [{ 
      level: { type: String, enum: ["free", "pro", "advanced"], default: "free" },
      update_t: { type: Date, default: Date.now }
    }]
  },
  webhookData: [{
    account: { type: String },
    mint: { type: String },
    url: { type: String }
  }],
  createdAt: { type: Date, default: Date.now },
},
{ timestamps: true }
);

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.isValidPassword = async function (password: string) {
  return await bcrypt.compare(password, this.password);
};

// const User = mongoose.model<User>("User", UserSchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
