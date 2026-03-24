"use client"

import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight, BarChart3, Clock, Package, Zap, TrendingUp, Activity, Shield } from "lucide-react"
import { PLAN_INFO } from "@/lib/utils"
import Link from "next/link"

export default function Dashboard() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const { plan } = user
  const planData = PLAN_INFO[plan.level]
  const usagePercentage = Math.round(((planData.totalCredits - plan.credits) / planData.totalCredits) * 100)

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Welcome back, <span className="font-medium text-foreground">{user.name}</span>! Here's an overview of your
            API usage and account status.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/endpoint">
            <Button variant="outline" className="shadow-sm">
              View Documentation
            </Button>
          </Link>
          <Link href="/dashboard/plans">
            <Button className="shadow-sm bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80">
              Upgrade Plan
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-card border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Current Plan
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <div className="text-2xl font-bold capitalize">{plan.level}</div>
                <Badge
                  variant={plan.level === "free" ? "secondary" : plan.level === "pro" ? "default" : "destructive"}
                  className="text-xs"
                >
                  {plan.level === "free" ? "Free" : plan.level === "pro" ? "Pro" : "Advanced"}
                </Badge>
              </div>
            </div>
            <Package className="h-8 w-8 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {plan.level === "free"
                ? "RPM: 60"
                : plan.level === "pro"
                  ? "RPM: 500"
                  : "RPM: 1500"}
            </p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Rate Limit
              </CardTitle>
              <div className="text-2xl font-bold mt-1">{planData.rateLimit}</div>
            </div>
            <Zap className="h-8 w-8 text-orange-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">requests per {planData.windowMs}</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Remaining Credits
              </CardTitle>
              <div className="text-2xl font-bold mt-1">{plan.credits.toLocaleString()}</div>
            </div>
            <Clock className="h-8 w-8 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">of {planData.totalCredits.toLocaleString()} total requests</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Usage</CardTitle>
              <div className="text-2xl font-bold mt-1">{usagePercentage}%</div>
            </div>
            <BarChart3 className="h-8 w-8 text-blue-500" />
          </CardHeader>
          <CardContent>
            <Progress value={usagePercentage} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {usagePercentage < 50 ? "Low usage" : usagePercentage < 80 ? "Moderate usage" : "High usage"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity - Takes 2 columns */}
        <Card className="dashboard-card lg:col-span-2">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" />
                  Recent Activity
                </CardTitle>
                <CardDescription className="mt-1">
                  Your recent API usage activity and performance metrics
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                Live
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 rounded-lg hover:bg-muted/20 transition-colors border border-border/50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <TrendingUp className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium leading-none">API Request #{200 + i}</p>
                      <Badge variant="secondary" className="text-xs">
                        Success
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(Date.now() - i * 3600000).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{Math.floor(Math.random() * 100)}ms</div>
                    <div className="text-xs text-muted-foreground">Response time</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-4 border-t">
              <Link href="/dashboard/endpoint">
                <Button variant="outline" className="w-full">
                  View Full Activity Log
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions & Tips */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="dashboard-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription>Manage your account and API settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/dashboard/api-key">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="font-medium">Manage API Key</div>
                    <div className="text-xs text-muted-foreground">View, copy, or regenerate your API key</div>
                  </div>
                </Button>
              </Link>
              <Link href="/dashboard/settings">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="font-medium">Account Settings</div>
                    <div className="text-xs text-muted-foreground">Update email, password, and preferences</div>
                  </div>
                </Button>
              </Link>
              <Link href="/dashboard/endpoint">
                <Button variant="outline" className="w-full justify-start h-auto p-4">
                  <div className="text-left">
                    <div className="font-medium">API Documentation</div>
                    <div className="text-xs text-muted-foreground">Learn how to integrate our API</div>
                  </div>
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Usage Tips */}
          <Card className="dashboard-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold">Optimization Tips</CardTitle>
              <CardDescription>Get the most out of your API usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="rounded-lg border p-4 hover:bg-muted/10 transition-colors">
                  <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-green-500"></div>
                    Optimize Requests
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Use batch requests to reduce API calls and improve performance.
                  </p>
                </div>
                <div className="rounded-lg border p-4 hover:bg-muted/10 transition-colors">
                  <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                    Implement Caching
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Cache responses to reduce API calls and improve application performance.
                  </p>
                </div>
                <div className="rounded-lg border p-4 hover:bg-muted/10 transition-colors">
                  <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                    Monitor Usage
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Regularly check your API usage to avoid hitting rate limits.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}