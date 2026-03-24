"use client"

import type React from "react"

import { useState } from "react"
import { Loader2, Mail, User, Lock, Shield, CheckCircle } from "lucide-react"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"

export default function AccountSettings() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [email, setEmail] = useState(user?.email || "")
  const [newEmail, setNewEmail] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [isChangingPassword, setIsChangingPassword] = useState(false)

  // Email verification state
  const [showEmailVerification, setShowEmailVerification] = useState(false)
  const [verificationStep, setVerificationStep] = useState<"form" | "verification-sent">("form")
  const [isSendingLink, setIsSendingLink] = useState(false)

  if (!user) {
    return null
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "New password and confirmation password must match",
      })
      return
    }

    setIsChangingPassword(true)
    const token = localStorage.getItem("token")
    const res = await fetch("/api/user/update/password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    })
    const data = await res.json()
    setIsChangingPassword(false)
    if (res.status === 200) {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      toast({
        title: "Password changed",
        description: "Your password has been changed successfully",
      })
    } else {
      toast({
        variant: "destructive",
        title: "Password change failed",
        description: data.error,
      })
    }
  }

  const handleChangeEmail = (e: React.FormEvent) => {
    e.preventDefault()

    if (!newEmail) {
      toast({
        variant: "destructive",
        title: "Email required",
        description: "Please enter your new email address",
      })
      return
    }

    if (newEmail === user.email) {
      toast({
        variant: "destructive",
        title: "Same email",
        description: "The new email is the same as your current email",
      })
      return
    }

    // Open the verification dialog
    setShowEmailVerification(true)
    setVerificationStep("form")
  }

  const handleSendVerificationLink = async () => {
    setIsSendingLink(true)

    try {
      // Send the password reset request to the backend
      const token = localStorage.getItem("token")
      const response = await fetch("/api/user/update/email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, newEmail }),
      })

      const data = await response.json()

      if (response.ok) {
        setVerificationStep("verification-sent")
        toast({
          title: "Reset link sent",
          description: "Please check your email for email reset instructions",
        })
      } else {
        throw new Error(data.error || "Failed to send reset link")
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send reset link. Please try again.",
      })
    } finally {
      setIsSendingLink(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
            <p className="text-lg text-muted-foreground">Manage your account preferences and security settings</p>
          </div>
        </div>

        {/* Account Status */}
        <div className="flex flex-wrap gap-3">
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Account Active
          </Badge>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
            <Shield className="h-3 w-3 mr-1" />
            Email Verified
          </Badge>
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
          >
            Plan: {user.plan.level}
          </Badge>
        </div>
      </div>

      {/* Account Overview */}
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Account Overview
          </CardTitle>
          <CardDescription>Your current account information and status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Full Name</label>
              <div className="text-lg font-medium">{user.name}</div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Email Address</label>
              <div className="text-lg font-medium">{user.email}</div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Member Since</label>
              <div className="text-lg font-medium">{new Date(user.createdAt).toLocaleDateString()}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Settings Tabs */}
      <Tabs defaultValue="email" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-muted/30 h-12">
          <TabsTrigger value="email" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <Mail className="h-4 w-4" />
            Email Settings
          </TabsTrigger>
          <TabsTrigger value="password" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <Lock className="h-4 w-4" />
            Password & Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="mt-6">
          <Card className="dashboard-card">
            <form onSubmit={handleChangeEmail}>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  Email Address
                </CardTitle>
                <CardDescription className="text-base">
                  Update your email address. You'll need to verify the new email before the change takes effect.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800">
                  <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <AlertDescription className="text-blue-700 dark:text-blue-300">
                    Changing your email address will require verification. You'll receive a confirmation link at your
                    new email address.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-3">
                    <Label htmlFor="current-email" className="text-sm font-medium">
                      Current Email Address
                    </Label>
                    <Input id="current-email" value={email} disabled className="bg-muted/30 h-12" />
                    <p className="text-xs text-muted-foreground">This is your currently verified email address</p>
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="new-email" className="text-sm font-medium">
                      New Email Address
                    </Label>
                    <Input
                      id="new-email"
                      type="email"
                      placeholder="Enter your new email address"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      required
                      className="h-12"
                    />
                    <p className="text-xs text-muted-foreground">Enter the new email address you'd like to use</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10">
                <Button type="submit" className="w-full md:w-auto">
                  <Mail className="mr-2 h-4 w-4" />
                  Update Email Address
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="password" className="mt-6">
          <Card className="dashboard-card">
            <form onSubmit={handleChangePassword}>
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Lock className="h-5 w-5 text-primary" />
                  Password & Security
                </CardTitle>
                <CardDescription className="text-base">
                  Update your password to keep your account secure. Use a strong, unique password.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800">
                  <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <AlertDescription className="text-amber-700 dark:text-amber-300">
                    Choose a strong password with at least 8 characters, including uppercase, lowercase, numbers, and
                    special characters.
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label htmlFor="current-password" className="text-sm font-medium">
                      Current Password
                    </Label>
                    <Input
                      id="current-password"
                      type="password"
                      placeholder="Enter your current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="h-12"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3">
                      <Label htmlFor="new-password" className="text-sm font-medium">
                        New Password
                      </Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="Enter your new password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        className="h-12"
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="confirm-password" className="text-sm font-medium">
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        placeholder="Confirm your new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        className="h-12"
                      />
                    </div>
                  </div>
                </div>

                {/* Password Strength Indicator */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Password Requirements</label>
                  <div className="grid gap-2 md:grid-cols-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle
                        className={`h-4 w-4 ${newPassword.length >= 8 ? "text-green-500" : "text-gray-300"}`}
                      />
                      <span
                        className={
                          newPassword.length >= 8 ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
                        }
                      >
                        At least 8 characters
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle
                        className={`h-4 w-4 ${/[A-Z]/.test(newPassword) ? "text-green-500" : "text-gray-300"}`}
                      />
                      <span
                        className={
                          /[A-Z]/.test(newPassword) ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
                        }
                      >
                        Uppercase letter
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle
                        className={`h-4 w-4 ${/[a-z]/.test(newPassword) ? "text-green-500" : "text-gray-300"}`}
                      />
                      <span
                        className={
                          /[a-z]/.test(newPassword) ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
                        }
                      >
                        Lowercase letter
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle
                        className={`h-4 w-4 ${/\d/.test(newPassword) ? "text-green-500" : "text-gray-300"}`}
                      />
                      <span
                        className={
                          /\d/.test(newPassword) ? "text-green-600 dark:text-green-400" : "text-muted-foreground"
                        }
                      >
                        Number
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/10 border-t">
                <Button type="submit" disabled={isChangingPassword} className="w-full md:w-auto">
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Changing Password...
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-4 w-4" />
                      Change Password
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Email Verification Dialog */}
      <Dialog open={showEmailVerification} onOpenChange={setShowEmailVerification}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              {verificationStep === "form" && "Verify New Email"}
              {verificationStep === "verification-sent" && "Check Your Email"}
            </DialogTitle>
            <DialogDescription className="text-base">
              {verificationStep === "form" && `We need to verify your new email address (${newEmail}).`}
              {verificationStep === "verification-sent" &&
                `We've sent a verification link to ${newEmail}. Please check your email to complete the verification.`}
            </DialogDescription>
          </DialogHeader>

          <div className="py-6">
            {verificationStep === "form" && (
              <Button onClick={handleSendVerificationLink} className="w-full h-12" disabled={isSendingLink}>
                {isSendingLink ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending verification...
                  </>
                ) : (
                  <>
                    <Mail className="mr-2 h-4 w-4" />
                    Send Verification Link
                  </>
                )}
              </Button>
            )}

            {verificationStep === "verification-sent" && (
              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center py-6 space-y-4">
                  <div className="p-4 rounded-full bg-primary/10">
                    <Mail className="h-12 w-12 text-primary" />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="font-medium">Verification Email Sent</h3>
                    <p className="text-sm text-muted-foreground">
                      Click the link in the email to verify your new email address. If you don't see the email, check
                      your spam folder.
                    </p>
                  </div>
                </div>

                <div className="text-center space-y-3">
                  <p className="text-sm text-muted-foreground">Didn't receive an email?</p>
                  <Button
                    variant="outline"
                    onClick={handleSendVerificationLink}
                    disabled={isSendingLink}
                    className="w-full"
                  >
                    {isSendingLink ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Resending...
                      </>
                    ) : (
                      <>
                        <Mail className="mr-2 h-4 w-4" />
                        Resend verification link
                      </>
                    )}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
