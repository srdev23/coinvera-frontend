import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { upgradePlanDetail } from "@/lib/payment/paymentService";
import { PLAN_INFO } from "@/lib/utils";
import { PlanLevel } from "@/lib/types";

async function handler(req: NextRequest) {
  await dbConnect();
  const { level, mode } = await req.json();

  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if(mode === "withBalance")
    {
      const price = PLAN_INFO[level as PlanLevel].price;
      if(user.balance > price){
        user.balance -= price;
        await user.save();
        await upgradePlanDetail(user, level);
      }else{
        throw new Error("Insufficient wallet balance!");
      }
    }
    else
      await upgradePlanDetail(user, level);

    return Response.json({ user }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to update user plan" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
