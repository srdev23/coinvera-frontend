"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

function VerifySignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [verificationStatus, setVerificationStatus] = useState<
    "loading" | "success" | "error"
  >("loading");

  useEffect(() => {
    async function verifySignupToken() {
      if (!token) {
        setVerificationStatus("error");
        return;
      }

      try {
        // Call the backend API to verify the token
        const response = await fetch(
          `/api/auth/signup/verify?token=${token}&type=signup`,
          {
            method: "GET",
          }
        );

        const data = await response.json();

        if (response.ok) {
          setVerificationStatus("success");

          // If the backend returns credentials, sign the user in
          if (data.token) {
            localStorage.setItem("token", data.token);
          }
        } else {
          setVerificationStatus("error");
        }
      } catch (error) {
        console.error("Error verifying token:", error);
        setVerificationStatus("error");
      }
    }

    verifySignupToken();
  }, [token]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="flex items-center gap-4 mb-8">
        <img
          src="/logo.png"
          alt="Coinver Logo"
          className="h-8 w-8"
        />
        <h1 className="text-2xl font-bold">Coinvera</h1>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Email Verification
          </CardTitle>
          <CardDescription className="text-center">
            {verificationStatus === "loading" &&
              "Verifying your email address..."}
            {verificationStatus === "success" &&
              "Your email has been verified successfully!"}
            {verificationStatus === "error" &&
              "There was a problem verifying your email."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8 space-y-6">
          {verificationStatus === "loading" && (
            <Loader2 className="h-16 w-16 text-primary animate-spin" />
          )}

          {verificationStatus === "success" && (
            <>
              <CheckCircle className="h-16 w-16 text-green-500" />
              <div className="text-center">
                <p className="mb-4">
                  Thank you for verifying your email address. Your account has
                  been created successfully.
                </p>
                <Button onClick={() => router.push("/dashboard")}>
                  Go to Dashboard
                </Button>
              </div>
            </>
          )}

          {verificationStatus === "error" && (
            <>
              <XCircle className="h-16 w-16 text-destructive" />
              <div className="text-center">
                <p className="mb-4">
                  The verification link is invalid or has expired. Please
                  try signing up again.
                </p>
                <Button onClick={() => router.push("/auth/signup")}>
                  Back to Sign Up
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function VerifySignupFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="flex items-center gap-4 mb-8">
        <img
          src="/logo.png"
          alt="Coinver Logo"
          className="h-8 w-8"
        />
        <h1 className="text-2xl font-bold">Coinvera</h1>
      </div>

      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mb-4" />
          <p className="text-center text-muted-foreground">
            Loading verification...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifySignup() {
  return (
    <Suspense fallback={<VerifySignupFallback />}>
      <VerifySignupContent />
    </Suspense>
  );
}
