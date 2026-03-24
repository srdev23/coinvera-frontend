import type { PaymentDetails } from "../../lib/types";

interface PaymentSummaryProps {
  details: PaymentDetails;
  paymentMethod: string;
}

export function PaymentSummary({
  details,
  paymentMethod,
}: PaymentSummaryProps) {
  const { plan, network, token, amount } = details;

  return (
    <>
      <h3 className="text-sm font-medium mb-2">Payment Summary</h3>
      <div className="rounded-md border p-4">
        <div className="space-y-2">
          {/* <div className="flex justify-between">
          <span className="text-sm">Plan:</span>
          <span className="text-sm font-medium">{plan.name}</span>
        </div> */}
          <div className="flex justify-between">
            <span className="text-sm">Amount:</span>
            <span className="text-sm font-medium">
              {amount} {token}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm font-medium">Network:</span>
            <div className="flex items-center">
              <img
                src={network.icon || "/placeholder.svg"}
                alt={network.name}
                className="mr-1 h-4 w-4"
              />
              <span className="text-sm">{network.name}</span>
            </div>
          </div>
          {/* <div className="flex justify-between">
          <span className="text-sm">Network:</span>
          <span className="text-sm font-medium">{network.name}</span>
        </div> */}
          <div className="flex justify-between">
            <span className="text-sm">Payment Method:</span>
            <span className="text-sm font-medium capitalize">
              {paymentMethod}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
