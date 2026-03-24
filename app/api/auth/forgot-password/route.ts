import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset"; // We'll create this model
import { sendVerificationEmail } from "@/lib/verification/email-service";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: "Email is required" }, { status: 400 });
    }

    // Check if user exists
    const user: User|null = await User.findOne({ email });
    if (!user) {
      // For security reasons, don't reveal that the user doesn't exist
      // Instead, pretend we sent an email
      return Response.json({ error: "User does not exist" }, { status: 404 });
    }

    // Check if there's already a pending reset for this email
    const existingReset = await PasswordReset.findOne({ email });
    if (existingReset) {
      // Delete the existing reset
      await PasswordReset.deleteOne({ email });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 1); // Token expires in 1 hour

    // Create a password reset record
    const passwordReset = new PasswordReset({
      email,
      resetToken,
      tokenExpires,
    });

    await passwordReset.save();

    // Create reset URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/auth/forgot-password/reset?token=${resetToken}`;

    // Send reset email
    const emailSent = await sendVerificationEmail(
      email,
      resetUrl,
      "password-reset"
    );

    if (!emailSent) {
      // If email fails to send, delete the reset record and return an error
      await PasswordReset.deleteOne({ email });
      return Response.json(
        { error: "Failed to send reset email" },
        { status: 500 }
      );
    }

    return Response.json(
      { message: "Password reset email sent" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in forgot password process:", error);
    return Response.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}
