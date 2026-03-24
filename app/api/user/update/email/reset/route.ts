import { withAuth } from "@/lib/middleware/auth";
import { EmailReset } from "@/models/EmailReset";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";

export async function handler(req: Request) {
  await dbConnect();

  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (!token) {
      return Response.json({ error: "Token is required" }, { status: 400 });
    }

    // Find the email reset record with this token
    const emailReset = await EmailReset.findOne({
      resetToken: token,
      tokenExpires: { $gt: new Date() },
    });

    if (!emailReset) {
      return Response.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }

    // Find the user with this email
    const user: User|null = await User.findOne({ email: emailReset.email });
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Update the user's email
    user.email = emailReset.newEmail;
    await user.save();

    // Delete the email reset record
    await EmailReset.deleteOne({ _id: emailReset._id });

    return Response.json(
      { message: "Email reset successful" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error resetting email:", error);
    return Response.json({ error: "Failed to reset email" }, { status: 500 });
  }
}

export const GET = withAuth(handler);
