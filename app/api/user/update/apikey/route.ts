// pages/api/auth/update-password.ts
import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/models/User";
import { withAuth } from "@/lib/middleware/auth";
import { generateApiKey } from "@/lib/utils";

const JWT_SECRET = process.env.JWT_SECRET as string;

async function handler(req: NextRequest) {
  await dbConnect();
  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const newApiKey = generateApiKey();

    user.plan.apiKey = newApiKey;
    await user.save();

    return Response.json({ user }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to generate new API key" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
