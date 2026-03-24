import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  await dbConnect();
  const { userId, withdrawId } = await req.json();
  try {
    //@ts-ignore
    const user = await User.findById(userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    const withdrawalRequest = user.withdrawal.find((w: any) => { return w._id.toString() === withdrawId });
    withdrawalRequest.state = "completed";
    user.balance -= withdrawalRequest.amount;
    await user.save();
    
    return Response.json({ user }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to approve user withdrawal" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);