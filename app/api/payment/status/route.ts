import { NextRequest } from "next/server";
import { checkPaymentStatus } from "@/lib/payment/paymentService";
import { withAuth } from "@/lib/middleware/auth";

async function handler(req: NextRequest) {
  try {
    const paymentId = req.nextUrl.searchParams.get("paymentId");
    if (!paymentId)
      return Response.json(
        { error: "Payment ID is required" },
        { status: 400 }
      );

    const status = await checkPaymentStatus(paymentId);
    return Response.json({ status }, { status: 200 });
  } catch (error) {
    console.error("Check payment status error:", error);

    if (error instanceof Error && error.message === "Payment not found") {
      return Response.json({ error: "Payment not found" }, { status: 404 });
    }

    return Response.json(
      { error: "Failed to check payment status" },
      { status: 500 }
    );
  }
}

export const GET = withAuth(handler);
