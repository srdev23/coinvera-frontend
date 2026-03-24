"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, Mail, ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  // Request state
  const [requestStep, setRequestStep] = useState<"form" | "confirmation-sent">(
    "form"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast({
        variant: "destructive",
        title: "Invalid input",
        description: "Please enter your email address",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Send the password reset request to the backend
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setRequestStep("confirmation-sent");
        toast({
          title: "Reset link sent",
          description:
            "Please check your email for password reset instructions",
        });
      } else {
        throw new Error(data.error || "Failed to send reset link");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to send reset link. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendLink = async () => {
    setIsSubmitting(true);

    try {
      // Resend password reset email
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: "Reset link resent",
          description: "A new password reset link has been sent to your email",
        });
      } else {
        throw new Error(data.error || "Failed to resend reset link");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to resend reset link. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
        {requestStep === "form" && (
          <>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl font-bold text-center">
                Forgot Password
              </CardTitle>
              <CardDescription className="text-center">
                Enter your email address and we'll send you a link to reset your
                password
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending reset link...
                    </>
                  ) : (
                    "Send Reset Link"
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex justify-center">
              <p className="text-sm text-muted-foreground">
                Remember your password?{" "}
                <Link
                  href="/auth/signin"
                  className="text-primary hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </>
        )}

        {requestStep === "confirmation-sent" && (
          <>
            <CardHeader className="space-y-1">
              <div className="flex items-center mb-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setRequestStep("form")}
                  className="mr-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <CardTitle className="text-2xl font-bold">
                  Check your email
                </CardTitle>
              </div>
              <CardDescription>
                We've sent a password reset link to <strong>{email}</strong>.
                Please check your email to reset your password.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center justify-center py-6 space-y-4">
                <Mail className="h-16 w-16 text-primary" />
                <p className="text-center">
                  Click the link in the email to reset your password. If you
                  don't see the email, check your spam folder.
                </p>
              </div>

              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Didn't receive an email?
                </p>
                <Button
                  variant="link"
                  onClick={handleResendLink}
                  disabled={isSubmitting}
                  className="text-sm p-0 h-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                      Resending...
                    </>
                  ) : (
                    "Resend reset link"
                  )}
                </Button>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
