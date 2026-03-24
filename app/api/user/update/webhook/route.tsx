import User from "@/models/User";
import dbConnect from "@/lib/mongodb";
import { NextRequest } from "next/server";
import { withAuth } from "@/lib/middleware/auth";
import { PLAN_INFO } from "@/lib/utils";

async function handler(req: NextRequest) {
  await dbConnect();
  const { account, mint, url, action } = await req.json();

  try {
    //@ts-ignore
    const user: User|null = await User.findById(req.userId);

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if(action === "add")
    {
      // Get the user's plan level and webhook limit
      const planLevel = user.plan.level;
      const webhookLimit = PLAN_INFO[planLevel].webhookLimit;
    
      // Check if the user has reached the limit
      if (user.webhookData.length >= webhookLimit) {
        return Response.json({ error: "Webhook limit reached for your plan" }, { status: 403 });
      }
    
      // Check if the webhook already exists
      const exists = user.webhookData.some(
        (w: any) => w.account === account && w.mint === mint && w.url === url
      );
      if (exists) {
        return Response.json({ error: "Webhook already exists" }, { status: 409 });
      }
      user.webhookData.push({ account, mint, url });
      await user.save();
    }
    else if(action === "remove"){
      // Remove the webhook matching all three fields
      const initialLength = user.webhookData.length;
      user.webhookData = user.webhookData.filter(
        (w: any) => !(w.account === account && w.mint === mint && w.url === url)
      );
      if (user.webhookData.length === initialLength) {
        return Response.json({ error: "Webhook not found" }, { status: 404 });
      }
      await user.save();
    }
    else
      return Response.json({ error: "Unknown action" }, { status: 403 });

    return Response.json({ user }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: "Failed to update user plan" },
      { status: 500 }
    );
  }
}

export const POST = withAuth(handler);
