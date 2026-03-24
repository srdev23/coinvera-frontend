"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ArrowLeft, Wallet, CreditCard, Shield, CheckCircle, Info, Loader2, AlertCircle } from "lucide-react"
import { PayWithWallet } from "@/components/payment/PayWithWallet"
import { PayWithCrypto } from "@/components/payment/PayWithCrypto"
import { PaymentSummary } from "@/components/payment/PaymentSummary"
import { PLAN_INFO, calculateTokenAmount, networks, getAvailablePaymentMethods, getDefaultPaymentMethod } from "@/lib/utils"
import type { PaymentToken, PlanLevel } from "@/lib/types"

function PaymentContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user } = useAuth()

  const availablePaymentMethods = getAvailablePaymentMethods()
  const defaultPaymentMethod = getDefaultPaymentMethod()
  
  // Initialize payment method properly
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "crypto">(() => {
    // If default method is available, use it; otherwise use first available method
    if (defaultPaymentMethod && availablePaymentMethods.includes(defaultPaymentMethod)) {
      return defaultPaymentMethod
    }
    return availablePaymentMethods.length > 0 ? availablePaymentMethods[0] : "wallet"
  })
  
  const [selectedToken, setSelectedToken] = useState<PaymentToken | "">("")
  const [paymentDetails, setPaymentDetails] = useState<any>(null)

  const planId = searchParams.get("plan") as PlanLevel
  const networkId = searchParams.get("network")

  const selectedPlan = planId ? PLAN_INFO[planId] : null
  const selectedNetwork = networkId && networkId in networks ? networks[networkId as keyof typeof networks] : null

  // Listen for token selection from child components
  const handleTokenSelect = (token: PaymentToken | "") => {
    setSelectedToken(token)
  }

  // Ensure all hooks are called at the top level
  useEffect(() => {
    if (!selectedPlan || !selectedNetwork) {
      router.push("/dashboard/plans")
    }
  }, [router])

  useEffect(() => {
    const paymentDetails = selectedToken && selectedPlan
      ? {
          plan: selectedPlan,
          network: selectedNetwork,
          token: selectedToken,
          amount: calculateTokenAmount(selectedPlan, selectedToken),
        }
      : null
    setPaymentDetails(paymentDetails)
  }, [selectedToken])

  // Handle payment method changes
  const handlePaymentMethodChange = (value: string) => {
    const newMethod = value as "wallet" | "crypto"
    if (availablePaymentMethods.includes(newMethod)) {
      setPaymentMethod(newMethod)
      // Clear token selection when switching methods
      setSelectedToken("")
    }
  }

  if (!selectedPlan || !selectedNetwork || !user) {
    return null
  }

  // If no payment methods are available, show error
  if (availablePaymentMethods.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => router.back()}
              className="h-10 w-10 hover:bg-muted/80 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="space-y-1">
              <h1 className="text-3xl font-bold tracking-tight">Payment Unavailable</h1>
              <p className="text-muted-foreground">Payment methods are currently disabled</p>
            </div>
          </div>

          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Payment Methods Disabled</h3>
                  <p className="text-sm text-red-700">
                    All payment methods are currently disabled. Please contact support or try again later.
                  </p>
                  <Button 
                    onClick={() => router.push("/dashboard/plans")}
                    className="mt-4"
                  >
                    Back to Plans
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const handlePaymentSuccess = () => {
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.back()}
            className="h-10 w-10 hover:bg-muted/80 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Complete Payment</h1>
            <p className="text-muted-foreground">Secure checkout for your {selectedPlan.name} plan subscription</p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Plan Summary - Left Column */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-l-4 border-l-blue-500 shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">Order Summary</CardTitle>
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 border-blue-200">
                    {selectedPlan.name}
                  </Badge>
                </div>
                <CardDescription>Review your subscription details before payment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-muted-foreground">Plan</span>
                    <span className="font-semibold">{selectedPlan.name}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-muted-foreground">Network</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="font-semibold">{selectedNetwork.name}</span>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium text-muted-foreground">Billing Cycle</span>
                    <span className="font-semibold">Monthly</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center py-3 bg-muted/30 rounded-lg px-3">
                    <span className="font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary">
                      ${selectedPlan.price}
                      <span className="text-sm font-normal text-muted-foreground">/month</span>
                    </span>
                  </div>
                </div>

                {/* Plan Features */}
                <div className="mt-6 pt-4 border-t">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    What's Included
                  </h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>API Access & Documentation</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>24/7 Technical Support</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Real-time Monitoring</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>Advanced Analytics</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Payment Summary */}
            {paymentDetails && (
              <Card className="border-l-4 border-l-green-500">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield className="h-5 w-5 text-green-500" />
                    Payment Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <PaymentSummary details={paymentDetails} paymentMethod={paymentMethod} />
                </CardContent>
              </Card>
            )}
          </div>

          {/* Payment Method - Right Column */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl flex items-center gap-2">
                  <CreditCard className="h-6 w-6 text-primary" />
                  Choose Payment Method
                </CardTitle>
                <CardDescription className="text-base">
                  Select your preferred payment option. All transactions are secured with enterprise-grade encryption.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {availablePaymentMethods.length > 1 ? (
                  <Tabs
                    value={paymentMethod}
                    onValueChange={(value) => handlePaymentMethodChange(value)}
                    className="w-full"
                  >
                    <TabsList className={`grid w-full mb-6 h-12 ${availablePaymentMethods.length === 2 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                      {availablePaymentMethods.includes('wallet') && (
                        <TabsTrigger
                          value="wallet"
                          className="flex items-center gap-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                          <Wallet className="h-4 w-4" />
                          Connect Wallet
                        </TabsTrigger>
                      )}
                      {availablePaymentMethods.includes('crypto') && (
                        <TabsTrigger
                          value="crypto"
                          className="flex items-center gap-2 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                        >
                          <CreditCard className="h-4 w-4" />
                          Direct Transfer
                        </TabsTrigger>
                      )}
                    </TabsList>

                    {availablePaymentMethods.includes('wallet') && (
                      <TabsContent value="wallet" className="space-y-4">
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                          <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-blue-900 mb-1">Wallet Payment</h4>
                              <p className="text-sm text-blue-700">
                                Connect your wallet to pay directly. This is the fastest and most secure method.
                              </p>
                            </div>
                          </div>
                        </div>
                        <PayWithWallet
                          plan={selectedPlan}
                          network={selectedNetwork}
                          networkId={networkId as string}
                          onSuccess={handlePaymentSuccess}
                          onTokenSelect={handleTokenSelect}
                        />
                      </TabsContent>
                    )}

                    {availablePaymentMethods.includes('crypto') && (
                      <TabsContent value="crypto" className="space-y-4">
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                          <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-amber-600 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-amber-900 mb-1">Direct Transfer</h4>
                              <p className="text-sm text-amber-700">
                                Send cryptocurrency directly to our wallet address. Payment will be detected automatically and your subscription will be activated instantly.
                              </p>
                            </div>
                          </div>
                        </div>
                        <PayWithCrypto
                          plan={selectedPlan}
                          network={selectedNetwork}
                          networkId={networkId as string}
                          onTokenSelect={handleTokenSelect}
                        />
                      </TabsContent>
                    )}
                  </Tabs>
                ) : (
                  // Single payment method - no tabs needed
                  <div className="space-y-4">
                    {availablePaymentMethods.includes('wallet') && (
                      <>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                          <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-blue-900 mb-1">Wallet Payment</h4>
                              <p className="text-sm text-blue-700">
                                Connect your wallet to pay directly. This is the fastest and most secure method.
                              </p>
                            </div>
                          </div>
                        </div>
                        <PayWithWallet
                          plan={selectedPlan}
                          network={selectedNetwork}
                          networkId={networkId as string}
                          onSuccess={handlePaymentSuccess}
                          onTokenSelect={handleTokenSelect}
                        />
                      </>
                    )}

                    {availablePaymentMethods.includes('crypto') && (
                      <>
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                          <div className="flex items-start gap-3">
                            <Info className="h-5 w-5 text-amber-600 mt-0.5" />
                            <div>
                              <h4 className="font-semibold text-amber-900 mb-1">Direct Transfer</h4>
                              <p className="text-sm text-amber-700">
                                Send cryptocurrency directly to our wallet address. Payment will be detected automatically and your subscription will be activated instantly.
                              </p>
                            </div>
                          </div>
                        </div>
                        <PayWithCrypto
                          plan={selectedPlan}
                          network={selectedNetwork}
                          networkId={networkId as string}
                          onTokenSelect={handleTokenSelect}
                        />
                      </>
                    )}
                  </div>
                )}
              </CardContent>
              <CardFooter className="bg-muted/30 border-t">
                <div className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Shield className="h-4 w-4 mt-0.5 text-green-600" />
                  <div>
                    <p className="font-medium text-foreground mb-1">Secure Payment Guarantee</p>
                    <p>
                      By proceeding with payment, you agree to our{" "}
                      <a href="#" className="text-primary hover:underline">
                        Terms of Service
                      </a>{" "}
                      and{" "}
                      <a href="#" className="text-primary hover:underline">
                        Privacy Policy
                      </a>
                      . All transactions are protected by enterprise-grade security.
                    </p>
                  </div>
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* Security Notice */}
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <Shield className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 mb-1">Your Security is Our Priority</h3>
                <p className="text-sm text-green-700">
                  We use industry-standard encryption and never store your private keys or sensitive payment
                  information. All transactions are processed securely through blockchain networks.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function PaymentFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Loading payment form...</p>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<PaymentFallback />}>
      <PaymentContent />
    </Suspense>
  );
}
