import { NextRequest } from "next/server";
import { createPayment } from "@/lib/payment/paymentService";
import { withAuth } from "@/lib/middleware/auth";
import { calculateTokenAmount, PLAN_INFO } from "@/lib/utils";
import { PlanLevel } from "@/lib/types";

async function handler(req: NextRequest) {
  try {
    const { planId, chain, currency } = await req.json();
    //@ts-ignore
    const userId = req.userId;
    if (!userId || !chain || !currency) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate chain
    if (!["solana", "bsc", "tron"].includes(chain)) {
      return Response.json({ error: "Invaild chain" }, { status: 400 });
    }

    // Validate currency based on chain
    const validCurrencies: Record<string, string[]> = {
      solana: ["SOL", "USDT", "USDC"],
      bsc: ["BNB", "USDT", "USDC"],
      tron: ["TRX", "USDT", "USDC"],
    };

    if (!validCurrencies[chain].includes(currency.toUpperCase())) {
      return Response.json(
        {
          error: `Invalid currency for ${chain}. Valid options: ${validCurrencies[
            chain
          ].join(", ")}`,
        },
        { status: 400 }
      );
    }

    const amount = calculateTokenAmount(PLAN_INFO[planId as PlanLevel], currency);

    const payment = await createPayment(
      planId,
      userId,
      chain,
      amount,
      currency.toUpperCase()
    );
    return Response.json({ payment }, { status: 200 });
  } catch (error) {
    console.error("Create payment error:", error);
    return Response.json(
      { error: "Failed to create payment" },
      { status: 500 }
    );
  }
}
export const POST = withAuth(handler);
