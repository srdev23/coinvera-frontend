"use client"

import { useState } from "react"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check, Star, Zap, Crown, Rocket } from "lucide-react"
import Link from "next/link"
import { cn, PLAN_INFO } from "@/lib/utils"

export default function Plans() {
  const { user } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState<keyof typeof PLAN_INFO | null>(null)

  if (!user) {
    return null
  }

  const planIcons = {
    free: Zap,
    pro: Star,
    advanced: Crown,
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Subscription Plans</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Choose the perfect plan for your needs. Upgrade or downgrade at any time with no hidden fees.
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <div className="h-2 w-2 rounded-full bg-green-500"></div>
          <span>All plans include 24/7 support and 99.9% uptime guarantee</span>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
        {Object.entries(PLAN_INFO).map(([key, plan]) => {
          const isCurrentPlan = user.plan.level === key
          const isSelected = selectedPlan === key
          const IconComponent = planIcons[key as keyof typeof planIcons]

          return (
            <Card
              key={key}
              className={cn(
                "relative overflow-hidden transition-all duration-300 hover:shadow-lg",
                "dashboard-card",
                plan.popular && "border-primary/50 shadow-lg scale-105 z-10",
                isSelected && "ring-2 ring-primary shadow-lg",
                isCurrentPlan && "bg-primary/5",
              )}
            >
              {plan.popular && (
                <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-2 text-center">
                  <div className="flex items-center justify-center gap-2 text-sm font-medium">
                    <Star className="h-4 w-4" />
                    Most Popular
                  </div>
                </div>
              )}

              <CardHeader className={cn("text-center pb-4", plan.popular && "pt-12")}>
                <div className="flex justify-center mb-4">
                  <div
                    className={cn(
                      "p-3 rounded-full",
                      key === "free" && "bg-blue-100 dark:bg-blue-900/20",
                      key === "pro" && "bg-purple-100 dark:bg-purple-900/20",
                      key === "advanced" && "bg-orange-100 dark:bg-orange-900/20",
                    )}
                  >
                    <IconComponent
                      className={cn(
                        "h-8 w-8",
                        key === "free" && "text-blue-600 dark:text-blue-400",
                        key === "pro" && "text-purple-600 dark:text-purple-400",
                        key === "advanced" && "text-orange-600 dark:text-orange-400",
                      )}
                    />
                  </div>
                </div>
                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                <CardDescription className="text-base mt-2">{plan.description}</CardDescription>

                <div className="mt-6">
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-lg text-muted-foreground">/month</span>
                  </div>
                  {key === "free" && <p className="text-sm text-muted-foreground mt-1">Perfect for getting started</p>}
                  {key === "pro" && (
                    <p className="text-sm text-muted-foreground mt-1">Best value for growing businesses</p>
                  )}
                  {key === "advanced" && (
                    <p className="text-sm text-muted-foreground mt-1">For enterprise-level applications</p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Plan Highlights */}
                <div className="pt-4 border-t space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Requests per day</span>
                    <span className="font-medium">
                      {key === "free" ? "100" : key === "pro" ? "10,000" : "Unlimited"}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Rate limit</span>
                    <span className="font-medium">{plan.rateLimit}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Support</span>
                    <span className="font-medium">
                      {key === "free" ? "Community" : key === "pro" ? "Email" : "Priority"}
                    </span>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="pt-6">
                {isCurrentPlan ? (
                  <div className="w-full space-y-2">
                    <Button className="w-full" disabled>
                      <Check className="mr-2 h-4 w-4" />
                      Current Plan
                    </Button>
                    <p className="text-xs text-center text-muted-foreground">You're currently on this plan</p>
                  </div>
                ) : (
                  <Button
                    className={cn(
                      "w-full",
                      plan.popular &&
                        "bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80",
                    )}
                    variant={isSelected ? "default" : "outline"}
                    disabled={key === "free" || user.plan.level === "advanced"}
                    onClick={() => setSelectedPlan(key as keyof typeof PLAN_INFO)}
                  >
                    {isSelected ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Selected
                      </>
                    ) : (
                      <>
                        <Rocket className="mr-2 h-4 w-4" />
                        {key === "free" ? "Current Plan" : "Upgrade to " + plan.name}
                      </>
                    )}
                  </Button>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>

      {/* Payment Section */}
      {selectedPlan && (
        <Card className="dashboard-card max-w-4xl mx-auto">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-semibold">Complete Your Upgrade</CardTitle>
            <CardDescription className="text-base">
              Secure payment with cryptocurrency. Your plan will be activated immediately after payment confirmation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Selected Plan Summary */}
            <div className="p-6 rounded-lg bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">Selected Plan: {PLAN_INFO[selectedPlan].name}</h3>
                  <p className="text-muted-foreground">{PLAN_INFO[selectedPlan].description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold">${PLAN_INFO[selectedPlan].price}</div>
                  <div className="text-sm text-muted-foreground">per month</div>
                </div>
              </div>
            </div>

            {/* Payment Methods */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-center">Choose Payment Method</h3>
              <p className="text-center text-muted-foreground">
                Select your preferred cryptocurrency for secure payment processing
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                <Link href={`/dashboard/plans/payment?plan=${selectedPlan}&network=solana`}>
                  <Button
                    variant="outline"
                    className="w-full h-16 flex-col gap-2 hover:bg-primary/5 hover:border-primary/50"
                  >
                    <img src="/sol-icon.svg?height=24&width=24" alt="Solana" className="h-6 w-6" />
                    <span className="font-medium">Solana (SOL)</span>
                  </Button>
                </Link>
                <Link href={`/dashboard/plans/payment?plan=${selectedPlan}&network=bsc`}>
                  <Button
                    variant="outline"
                    className="w-full h-16 flex-col gap-2 hover:bg-primary/5 hover:border-primary/50"
                  >
                    <img src="/bnb-icon.svg?height=24&width=24" alt="BSC" className="h-6 w-6" />
                    <span className="font-medium">BSC (BNB)</span>
                  </Button>
                </Link>
                <Link href={`/dashboard/plans/payment?plan=${selectedPlan}&network=tron`}>
                  <Button
                    variant="outline"
                    className="w-full h-16 flex-col gap-2 hover:bg-primary/5 hover:border-primary/50"
                  >
                    <img src="/tron-icon.svg?height=24&width=24" alt="TRON" className="h-6 w-6" />
                    <span className="font-medium">TRON (TRX)</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* Security Notice */}
            <div className="text-center p-4 bg-muted/20 rounded-lg">
              <p className="text-sm text-muted-foreground">
                🔒 All payments are processed securely through blockchain networks. Your subscription will be activated
                automatically upon payment confirmation.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* FAQ Section */}
      <Card className="dashboard-card max-w-4xl mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl font-semibold">Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Can I change plans anytime?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.
                </p>
              </div>
              <div>
                <h3 className="font-medium mb-2">What happens if I exceed my limits?</h3>
                <p className="text-sm text-muted-foreground">
                  Your requests will be rate-limited. Consider upgrading to a higher plan for more capacity.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Do you offer refunds?</h3>
                <p className="text-sm text-muted-foreground">
                  Due to the nature of cryptocurrency payments, all sales are final. Please choose carefully.
                </p>
              </div>
              <div>
                <h3 className="font-medium mb-2">Is there a free trial?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes! The Free plan includes 100 requests per day to help you get started.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
