import { Check, Copy, Loader2 } from "lucide-react";
import type { PaymentStatus } from "../../../lib/types";
import { Button } from "@/components/ui/button";

interface PaymentStepperProps {
  status: PaymentStatus;
  tokenAmount?: number;
  selectedToken?: string;
  paymentAddress?: string;
  onCopyAddress?: () => void;
  paymentProgress?: number;
}

export function PaymentStepper({
  status,
  tokenAmount,
  selectedToken,
  paymentAddress,
  onCopyAddress,
  paymentProgress,
}: PaymentStepperProps) {
  // Helper function to determine step status
  const getStepStatus = (step: number) => {
    const statusMap = {
      pending: 2,
      detected: 3,
      processing: 4,
      confirmed: 5,
      failed: 0,
    };

    const currentStep = statusMap[status] || 0;

    if (step < currentStep) return "completed";
    if (step === currentStep) return "active";
    return "inactive";
  };

  return (
    <>
      {/* Show payment address for pending status */}
      {status === "pending" && paymentAddress && (
        <div className="flex items-center space-x-2">
          <div className="grid flex-1 gap-2">
            <label className="text-sm font-medium">Payment Address</label>
            <div className="flex items-center">
              <code className="relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm flex-1 overflow-x-auto">
                {paymentAddress}
              </code>
              <Button
                variant="outline"
                size="icon"
                className="ml-2"
                onClick={onCopyAddress}
              >
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy address</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Show timer for pending status */}
      {status === "pending" && paymentProgress !== undefined && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm font-medium">Time remaining:</div>
          <div className="text-sm font-medium bg-muted px-3 py-1 rounded-full">
            {Math.floor(paymentProgress / 60)}m {paymentProgress % 60}s
          </div>
        </div>
      )}

      {/* Status text for detected/processing */}
      {(status === "detected" || status === "processing") && (
        <div className="flex justify-between items-center mt-4">
          <div className="text-sm font-medium">Processing payment...</div>
        </div>
      )}

      {/* Horizontal Stepper */}
      <div className="mt-6 mb-4">
        <div className="flex justify-between items-start">
          {/* Step 1: Created payment */}
          <div className="flex flex-col items-center">
            <div
              className={`h-10 w-10 rounded-full ${
                getStepStatus(1) !== "inactive" ? "bg-green-500" : "bg-muted"
              } flex items-center justify-center text-white`}
            >
              <Check className="h-5 w-5" />
            </div>
            <div className="text-xs mt-2 text-center max-w-[80px] min-h-[32px]">
              Created payment
            </div>
          </div>

          {/* Connector */}
          <div
            className={`h-[2px] flex-1 ${
              getStepStatus(2) !== "inactive" ? "bg-green-500" : "bg-muted"
            } mx-2 mt-5`}
          ></div>

          {/* Step 2: Detected deposit */}
          <div className="flex flex-col items-center">
            <div
              className={`h-10 w-10 rounded-full ${
                getStepStatus(2) === "completed"
                  ? "bg-green-500"
                  : getStepStatus(2) === "active"
                  ? "bg-primary"
                  : "bg-muted"
              } flex items-center justify-center text-white relative ${
                getStepStatus(2) === "active" ? "animate-pulse" : ""
              }`}
            >
              {getStepStatus(2) === "completed" ? (
                <Check className="h-5 w-5" />
              ) : getStepStatus(2) === "active" ? (
                <>
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary animate-ping"></span>
                  2
                </>
              ) : (
                2
              )}
            </div>
            <div className="text-xs mt-2 text-center max-w-[80px] min-h-[32px]">
              Pending deposit
            </div>
          </div>

          {/* Connector */}
          <div
            className={`h-[2px] flex-1 ${
              getStepStatus(3) !== "inactive" ? "bg-green-500" : "bg-muted"
            } mx-2 mt-5`}
          ></div>

          {/* Step 3: Processing */}
          <div
            className={`flex flex-col items-center ${
              getStepStatus(3) === "inactive" ? "opacity-50" : ""
            }`}
          >
            <div
              className={`h-10 w-10 rounded-full ${
                getStepStatus(3) === "completed"
                  ? "bg-green-500"
                  : getStepStatus(3) === "active"
                  ? "bg-primary"
                  : "bg-muted"
              } flex items-center justify-center text-white relative ${
                getStepStatus(3) === "active" ? "animate-pulse" : ""
              }`}
            >
              {getStepStatus(3) === "completed" ? (
                <Check className="h-5 w-5" />
              ) : getStepStatus(3) === "active" ? (
                <>
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary animate-ping"></span>
                  3
                </>
              ) : (
                3
              )}
            </div>
            <div className="text-xs mt-2 text-center max-w-[80px] min-h-[32px]">
              Processing
            </div>
          </div>

          {/* Connector */}
          <div
            className={`h-[2px] flex-1 ${
              getStepStatus(4) !== "inactive" ? "bg-green-500" : "bg-muted"
            } mx-2 mt-5`}
          ></div>

          {/* Step 4: Confirmed */}
          <div
            className={`flex flex-col items-center ${
              getStepStatus(4) === "inactive" ? "opacity-50" : ""
            }`}
          >
            <div
              className={`h-10 w-10 rounded-full ${
                getStepStatus(4) === "completed"
                  ? "bg-green-500"
                  : getStepStatus(4) === "active"
                  ? "bg-primary"
                  : "bg-muted"
              } flex items-center justify-center text-white relative ${
                getStepStatus(4) === "active" ? "animate-pulse" : ""
              }`}
            >
              {getStepStatus(4) === "completed" ? (
                <Check className="h-5 w-5" />
              ) : getStepStatus(4) === "active" ? (
                <>
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary animate-ping"></span>
                  4
                </>
              ) : (
                4
              )}
            </div>
            <div className="text-xs mt-2 text-center max-w-[80px] min-h-[32px]">
              Confirming
            </div>
          </div>
        </div>
      </div>

      {/* Status message */}
      {status === "pending" && (
        <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800 mt-4">
          <p className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-2"
            >
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            Please send exactly {tokenAmount} {selectedToken} to the address
            above. The payment will be automatically detected.
          </p>
        </div>
      )}

      {(status === "detected" || status === "processing") && (
        <div className="rounded-md bg-blue-50 border border-blue-200 p-3 text-sm text-blue-800 mt-4">
          <p className="flex items-center">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Your deposit has been detected. We are now processing your payment.
          </p>
        </div>
      )}
    </>
  );
}
