// pages/api/auth/signup.ts
import crypto from "crypto";
import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { sendVerificationEmail } from "@/lib/verification/email-service";
import { PendingUser } from "@/models/PendingUser";

export async function POST(req: Request) {
  await dbConnect();
  try {
    const { name, email, password, referrer } = await req.json();

    if (!name || !email || !password) {
      return Response.json(
        { error: "Name, Email and password are required" },
        { status: 400 }
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return Response.json({ error: "User already exists" }, { status: 409 });
    }

    // Check if there's already a pending verification for this email
    const existingPending = await PendingUser.findOne({ email });
    if (existingPending) {
      // Delete the existing pending verification
      await PendingUser.deleteOne({ email });
    }

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 24); // Token expires in 24 hours

    // Create a pending user record
    const pendingUser = new PendingUser({
      name,
      email,
      password,
      referrer,
      verificationToken,
      tokenExpires,
    });

    await pendingUser.save();

    // Create verification URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const verificationUrl = `${baseUrl}/auth/signup/verify?token=${verificationToken}`;

    // Send verification email
    const emailSent = await sendVerificationEmail(
      email,
      verificationUrl,
      "signup"
    );

    if (!emailSent) {
      // If email fails to send, delete the pending user and return an error
      await PendingUser.deleteOne({ email });
      return Response.json(
        { error: "Failed to send verification email" },
        { status: 500 }
      );
    }

    return Response.json(
      { message: "Verification email sent" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in signup process:", error);
    return Response.json(
      { error: "Failed to process signup" },
      { status: 500 }
    );
  }
}
