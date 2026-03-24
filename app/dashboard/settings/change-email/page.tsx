"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function ChangeEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [newEmail, setNewEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [changeStatus, setChangeStatus] = useState<"form" | "success" | "error">(
    "form"
  );
  const [errorMessage, setErrorMessage] = useState<string>("");

  const token = searchParams.get("token");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/user/update/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ newEmail }),
      });

      const data = await response.json();

      if (response.ok) {
        setChangeStatus("success");
        toast({
          title: "Email change request sent",
          description: "Please check your new email for verification instructions",
        });
      } else {
        setErrorMessage(data.error || "Failed to request email change");
        setChangeStatus("error");
      }
    } catch (error) {
      setErrorMessage("Failed to request email change. Please try again.");
      setChangeStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Show success state
  if (changeStatus === "success") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Email Change Requested
            </CardTitle>
            <CardDescription className="text-center">
              We&apos;ve sent a verification link to your new email address
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 space-y-6">
            <CheckCircle className="h-16 w-16 text-green-500" />
            <div className="text-center">
              <p className="mb-4">
                Please check your new email address and click the verification link to complete the email change.
              </p>
              <Button onClick={() => router.push("/dashboard/settings")}>
                Back to Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show error state
  if (changeStatus === "error") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">
              Email Change Failed
            </CardTitle>
            <CardDescription className="text-center">
              {errorMessage}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-8 space-y-6">
            <XCircle className="h-16 w-16 text-destructive" />
            <div className="text-center">
              <p className="mb-4">
                There was a problem requesting the email change.
              </p>
              <Button onClick={() => setChangeStatus("form")}>Try Again</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Change Email Address
          </CardTitle>
          <CardDescription className="text-center">
            Enter your new email address to update your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newEmail">New Email Address</Label>
              <Input
                id="newEmail"
                type="email"
                placeholder="Enter your new email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Requesting change...
                </>
              ) : (
                "Request Email Change"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function ChangeEmailFallback() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin mb-4" />
          <p className="text-center text-muted-foreground">
            Loading email change form...
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ChangeEmail() {
  return (
    <Suspense fallback={<ChangeEmailFallback />}>
      <ChangeEmailContent />
    </Suspense>
  );
}
