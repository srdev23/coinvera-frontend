import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  await dbConnect();
  const { network, receipient, amount } = await req.json();

  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if(user.withdrawal.find(w => w.state === "pending")){
      return Response.json({ error: "There is a penindg request" }, { status: 401 });
    }

    user.withdrawal.push({
        network,
        receipient,
        amount,
        state: "pending",
        date: new Date(),
    })
    await user.save();
    
    return Response.json({ user }, { status: 200 });
  } catch (error) {
    console.log(error)
    return Response.json(
      { error: "Failed to apply user withdrawal" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
