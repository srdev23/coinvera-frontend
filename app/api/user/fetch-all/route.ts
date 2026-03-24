// pages/api/auth/update-password.ts
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  await dbConnect();
  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user || user.role !== "admin") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await User.find({});

    return Response.json({ users }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
