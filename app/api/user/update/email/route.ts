import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { sendVerificationEmail } from "@/lib/verification/email-service";
import { EmailReset } from "@/models/EmailReset";
import { withAuth } from "@/lib/middleware/auth";

export async function handler(req: Request) {
  await dbConnect();

  try {
    const { email, newEmail } = await req.json();

    if (!email || !newEmail) {
      return Response.json(
        { error: "Email and new Email are required" },
        { status: 400 }
      );
    }

    // Check if user exists
    const user: User|null = await User.findOne({ email });
    if (!user) {
      // For security reasons, don't reveal that the user doesn't exist
      // Instead, pretend we sent an email
      return Response.json({ error: "User does not exist" }, { status: 404 });
    }

    // Check if new email exists
    const exist = await User.findOne({ email: newEmail });
    if (exist) {
      // For security reasons, don't reveal that the user doesn't exist
      // Instead, pretend we sent an email
      return Response.json(
        { error: "User is already registered with new email" },
        { status: 400 }
      );
    }

    // Check if there's already a pending reset for this email
    const existingReset = await EmailReset.findOne({ email });
    if (existingReset) {
      // Delete the existing reset
      await EmailReset.deleteOne({ email });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const tokenExpires = new Date();
    tokenExpires.setHours(tokenExpires.getHours() + 1); // Token expires in 1 hour

    // Create a password reset record
    const emailReset = new EmailReset({
      email,
      newEmail,
      resetToken,
      tokenExpires,
    });

    await emailReset.save();

    // Create reset URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/dashboard/settings/change-email?token=${resetToken}`;

    // Send reset email
    const emailSent = await sendVerificationEmail(
      newEmail,
      resetUrl,
      "password-reset",
      email
    );

    if (!emailSent) {
      // If email fails to send, delete the reset record and return an error
      await EmailReset.deleteOne({ email });
      return Response.json(
        { error: "Failed to send reset email" },
        { status: 500 }
      );
    }

    return Response.json({ message: "Email reset link sent" }, { status: 200 });
  } catch (error) {
    console.error("Error in forgot password process:", error);
    return Response.json(
      { error: "Failed to process password reset request" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
