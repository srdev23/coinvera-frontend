// pages/api/auth/update-password.ts
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  await dbConnect();

  const { currentPassword, newPassword } = await req.json();

  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isPasswordValid = await user.isValidPassword(currentPassword);
    if (!isPasswordValid) {
      return Response.json(
        { error: "Current password is not correct" },
        { status: 401 }
      );
    }

    user.password = newPassword;
    await user.save();

    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
