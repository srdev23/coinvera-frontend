// pages/api/auth/update-password.ts
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  await dbConnect();
  const { email } = await req.json();

  try {
    const result = await User.deleteOne({ email });

    if (result.deletedCount <= 0)
      return Response.json({ error: "User not found" }, { status: 400 });
    return Response.json({ success: true }, { status: 200 });
  } catch (error) {
    return Response.json({ error: "Failed to delete user" }, { status: 500 });
  }
}

export const DELETE = withAuth(handler);
