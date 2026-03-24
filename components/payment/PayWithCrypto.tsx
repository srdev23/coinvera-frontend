"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X } from "lucide-react";
import type {
  NetworkInfo,
  PaymentStatus,
  PaymentToken,
  PlanInfo,
} from "../../lib/types";
import { PaymentExpireTime, calculateTokenAmount } from "@/lib/utils";
import { PaymentStepper } from "./stepper/PaymentStepper";

interface PayWithCryptoProps {
  plan: PlanInfo;
  network: NetworkInfo;
  networkId: string;
  onTokenSelect: (token: PaymentToken | "") => void;
}

export function PayWithCrypto({
  plan,
  network,
  networkId,
  onTokenSelect,
}: PayWithCryptoProps) {
  const { toast } = useToast();
  const router = useRouter();

  const [selectedToken, setSelectedToken] = useState<PaymentToken | "">("");
  const [showCryptoModal, setShowCryptoModal] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [paymentProgress, setPaymentProgress] = useState(PaymentExpireTime); // 1 hour in seconds
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("pending");
  const [paymentAddress, setPaymentAddress] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [tokenAmount, setTokenAmount] = useState(0);
  // Simulate payment confirmation
  useEffect(() => {
    const _tokenAmount = selectedToken
    ? calculateTokenAmount(plan, selectedToken as PaymentToken)
    : 0;
    setTokenAmount(_tokenAmount);
  }, [])
  

  useEffect(() => {
    if (showCryptoModal && paymentStatus === "pending") {
      let _progress = PaymentExpireTime;
      const intervalId = setInterval(() => {
        const checkPaymentStatus = async () => {
          if (!paymentId) return;

          try {
            const _token = localStorage.getItem("token");
            const res = await fetch(
              `/api/payment/status?paymentId=${paymentId}`,
              {
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${_token}`,
                },
              }
            );

            if (!res.ok) {
              throw new Error("Failed to check payment status");
            }

            const data = await res.json();
            if (data.status === "detected") {
              setPaymentStatus("detected");
            } else if (data.status === "processing") {
              setPaymentStatus("processing");
            } else if (data.status === "confirmed") {
              setPaymentStatus("confirmed");
              clearInterval(intervalId);
              toast({
                title: "Payment successful",
                description: `Your plan has been upgraded to ${plan?.name}`,
              });
            } else if (data.status === "failed") {
              setPaymentStatus("failed");
              clearInterval(intervalId);
              toast({
                title: "Payment failed",
                description:
                  "Your payment could not be processed. Please try again.",
              });
            }
          } catch (error) {
            console.error("Error checking payment status:", error);
          }
        };
        _progress--;
        setPaymentProgress(_progress);
        if (_progress % 5 === 0) checkPaymentStatus();
        if (_progress <= 0) {
          clearInterval(intervalId);
          setPaymentStatus("failed");
        }
      }, 1000);

      return () => clearInterval(intervalId);
    }
  }, [showCryptoModal]);

  const payWithCrypto = async () => {
    if (!selectedToken) {
      toast({
        variant: "destructive",
        title: "Token required",
        description: "Please select a token to continue",
      });
      return;
    }

    try {
      setIsCreating(true);
      const _token = localStorage.getItem("token");
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${_token}`,
        },
        body: JSON.stringify({
          planId: plan.id,
          currency: selectedToken,
          chain: networkId,
          amount: tokenAmount,
        }),
      });

      if (!res.ok) {
        throw new Error("There was an error processing your payment");
      }

      const paymentData = (await res.json()).payment;
      setPaymentAddress(paymentData.walletAddress);
      setPaymentId(paymentData.paymentId);
      setTokenAmount(paymentData.amount);
      setShowCryptoModal(true);
      setPaymentProgress(PaymentExpireTime);
      setPaymentStatus("pending");
    } catch (e) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description:
          "There was an error processing your payment. Please try again.",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(paymentAddress);
    toast({
      title: "Address copied",
      description: "The payment address has been copied to your clipboard",
    });
  };

  const closeModal = () => {
    setShowCryptoModal(false);
    setShowCloseConfirm(false);
    setPaymentProgress(PaymentExpireTime);
    setPaymentStatus("pending");
  };

  return (
    <>
      <div className="rounded-md border p-4 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Token</label>
          <Select
            value={selectedToken}
            onValueChange={(value) => {
              setSelectedToken(value as PaymentToken);
              onTokenSelect(value as PaymentToken);
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select token" />
            </SelectTrigger>
            <SelectContent>
              {network.tokens.map((token) => (
                <SelectItem key={token} value={token}>
                  {token}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          className="w-full"
          onClick={payWithCrypto}
          disabled={!selectedToken || isCreating}
        >
          {isCreating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating New Payment...
            </>
          ) : (
            "Continue to Payment"
          )}
        </Button>
      </div>

      {/* Crypto Payment Modal */}
      <Dialog
        open={showCryptoModal}
        onOpenChange={() => {
          if (paymentStatus === "pending" || paymentStatus === "processing")
            setShowCloseConfirm(true);
          else closeModal();
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Send Payment</DialogTitle>
            <DialogDescription>
              Send {tokenAmount} {selectedToken} to the address below.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {showCloseConfirm ? (
              <div className="space-y-4">
                <p className="text-center">
                  Are you sure you want to close the payment window? This will
                  cancel your payment process.
                </p>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setShowCloseConfirm(false)}
                  >
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={closeModal}>
                    Close Payment
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {paymentStatus === "pending" && (
                  <PaymentStepper
                    status="pending"
                    tokenAmount={tokenAmount}
                    selectedToken={selectedToken}
                    paymentAddress={paymentAddress}
                    onCopyAddress={copyAddress}
                    paymentProgress={paymentProgress}
                  />
                )}

                {paymentStatus === "detected" && (
                  <PaymentStepper status="detected" />
                )}

                {paymentStatus === "processing" && (
                  <PaymentStepper status="processing" />
                )}

                {paymentStatus === "confirmed" && (
                  <div className="flex flex-col items-center justify-center py-4 space-y-4">
                    <div className="rounded-full bg-green-500 p-3">
                      <Check className="h-8 w-8 text-white-500" />
                    </div>
                    <p className="text-center font-medium">
                      Payment Confirmed!
                    </p>
                    <p className="text-center text-sm text-muted-foreground">
                      Your plan has been upgraded to {plan.name}.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push("/dashboard")}
                      className="mt-2"
                    >
                      Go to Dashboard
                    </Button>
                  </div>
                )}

                {paymentStatus === "failed" && (
                  <div className="flex flex-col items-center justify-center py-4 space-y-4">
                    <div className="rounded-full bg-red-100 p-3">
                      <X className="h-8 w-8 text-red-600" />
                    </div>
                    <p className="text-center font-medium">Payment Failed</p>
                    <p className="text-center text-sm text-muted-foreground">
                      No payment was detected within the time limit.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push("/dashboard")}
                      className="mt-2"
                    >
                      Return to Dashboard
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
