import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";

export async function POST(req: Request) {
  await dbConnect();

  try {
    const { token, password } = await req.json();

    if (!token || !password) {
      return Response.json(
        { error: "Token and password are required" },
        { status: 400 }
      );
    }

    // Validate password length
    if (password.length < 8) {
      return Response.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      );
    }

    // Find the password reset record with this token
    const passwordReset = await PasswordReset.findOne({
      resetToken: token,
      tokenExpires: { $gt: new Date() },
    });

    if (!passwordReset) {
      return Response.json(
        { error: "Invalid or expired reset token" },
        { status: 400 }
      );
    }

    // Find the user with this email
    const user: User|null = await User.findOne({ email: passwordReset.email });
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Update the user's password
    user.password = password;
    await user.save();

    // Delete the password reset record
    await PasswordReset.deleteOne({ _id: passwordReset._id });

    return Response.json(
      { message: "Password reset successful" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error resetting password:", error);
    return Response.json(
      { error: "Failed to reset password" },
      { status: 500 }
    );
  }
}
