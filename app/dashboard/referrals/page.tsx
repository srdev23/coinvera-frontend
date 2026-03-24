"use client"

import { useState } from "react"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  Users,
  Gift,
  Wallet,
  Copy,
  DollarSign,
  TrendingUp,
  Mail,
  MessageCircle,
  Github,
  CreditCard,
  Coins,
  CheckCircle,
  Info,
  Crown,
  Target,
  User as UserIcon,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { cn, MinWithdrawAmount, PLAN_INFO, ReferralFeeRate } from "@/lib/utils"
import User from "@/models/User";
import { PlanLevel, RefHistory } from "@/lib/types"

export default function ReferralsPage() {
  const { user, refUsers } = useAuth()
  const { toast } = useToast()
  
  if (!user) {
    return null
  }

  // React Hook
  const [referralStats, setReferralStats] = useState({
    totalReferrals: refUsers?.length,
    activeReferrals: getActiveReferrals(refUsers),
    totalEarnings: calculateTotalEarning(refUsers),
    monthlyEarnings: getMonthlyEarning(refUsers),
    walletBalance: user.balance,
    conversionRate: getConversionRate(refUsers),
    // pendingPayouts: 45.0,
  })

  const [referralHistory] = useState(getRefHistory(refUsers))
    const [withdrawalModal, setWithdrawalModal] = useState(false)
  const [renewalModal, setRenewalModal] = useState(false)
  const [withdrawalForm, setWithdrawalForm] = useState({
    network: "",
    address: "",
    amount: 0,
  })
  const [selectedPlan, setSelectedPlan] = useState("")
  const [isLoading, setIsLoading] = useState(false);

  // utils functions
  function getConversionRate(refUsers: User[]|null){
    if(!refUsers || refUsers.length === 0)
      return 0;
    const conversionRate = refUsers.length * 100 / getActiveReferrals(refUsers);
    return conversionRate;
  }

  function getActiveReferrals(refUsers: User[]|null){
    if(!refUsers)
      return 0;
    return refUsers?.filter(refuser => refuser.plan.level !== "free").length;
  }

  function calculateTotalEarning(refUsers: User[]|null) {
    if(!refUsers)
      return 0;
    const totalEarning = refUsers?.reduce((total, refUser) => {
      return total + refUser.plan.history.reduce((t, h) => {
        return t + PLAN_INFO[h.level].price * ReferralFeeRate;
      }, 0)
    }, 0);
    return totalEarning;
  }

  function getMonthlyEarning(refUsers: User[]|null){
    if(!refUsers)
      return 0;
    const monthlyEarning = refUsers.filter(
      refUser => new Date(refUser.plan.from_t).getMonth() === new Date().getMonth()
    ).reduce((t, c) => {
      return t + PLAN_INFO[c.plan.level].price * ReferralFeeRate
    }, 0);
    return monthlyEarning;
  }


  function getRefHistory(refUsers: User[]|null){
    if(!refUsers)
      return [];
    const refHistory: RefHistory[] = [];
    refUsers.forEach((refuser, r_index) => {
      const history = refuser.plan.history.map((h, h_index) => {
        return {
          id: r_index * h_index + h_index - r_index,
          email: refuser.email,
          plan: h.level,
          status: refuser.plan.to_t >= new Date(),
          earning: PLAN_INFO[h.level].price * ReferralFeeRate,
          date: h.update_t
        }
      })
      refHistory.push(...history);
    })
    refHistory.sort((a, b) => b.date.valueOf() - a.date.valueOf());
    return refHistory;
  }

  // Component functions
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const referralLink = `${baseUrl}/auth/signup?ref=${user?._id || "USER123"}`

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink)
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard",
    })
  }

  const handleWithdraw = (network: string) => {
    setWithdrawalForm({ ...withdrawalForm, network })
    setWithdrawalModal(true)
  }

  const submitWithdrawal = async () => {
    if (!withdrawalForm.address || !withdrawalForm.amount) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    if (withdrawalForm.amount < MinWithdrawAmount) {
      toast({
        title: "Error",
        description: `Withdraw amount should be at least $${MinWithdrawAmount}`,
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)
    const token = localStorage.getItem("token");
    const res = await fetch("/api/user/withdrawal/apply", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ network: withdrawalForm.network, receipient: withdrawalForm.address, amount: withdrawalForm.amount }),
    });
    const data = await res.json();

    if (!res.ok) {
      // throw new Error(data.error || "Failed to update plan");
      toast({
        title: data.error,
        description: `Failed the request of withdrawal $${withdrawalForm.amount} to ${withdrawalForm.network} address`,
        variant: "destructive"
      })
      setIsLoading(false);
      return;
    }

    toast({
      title: "Withdrawal Initiated",
      description: `Withdrawal of $${withdrawalForm.amount} to ${withdrawalForm.network} address has been submitted`,
    })
    setIsLoading(false)
    setWithdrawalModal(false)
    setWithdrawalForm({ network: "", address: "", amount: 0 })
  }

  const handleRenewPlan = () => {
    setRenewalModal(true)
  }

  const submitPlanRenewal = async () => {
    if (!selectedPlan) {
      toast({
        title: "Error",
        description: "Please select a plan",
        variant: "destructive",
      })
      return
    }
    setIsLoading(true)
    const token = localStorage.getItem("token");
    const res = await fetch("/api/user/update/plan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ level: selectedPlan, mode: "withBalance" }),
    });
    // const data = await res.json();

    if (!res.ok) {
      // throw new Error(data.error || "Failed to update plan");
      toast({
        title: "Failed request",
        description: `Failed upgrading ${selectedPlan} plan using wallet balance`,
        variant: "destructive"
      })
      setIsLoading(false)
      return;
    }
    toast({
      title: "Plan Renewed",
      description: `Successfully renewed ${selectedPlan} plan using wallet balance`,
    })
    setReferralStats({...referralStats, walletBalance: referralStats.walletBalance - PLAN_INFO[selectedPlan as PlanLevel].price})
    setIsLoading(false)
    setRenewalModal(false)
    setSelectedPlan("")
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 text-white">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Referral System</h1>
            <p className="text-lg text-muted-foreground">Earn commissions by referring users and promoting Coinvera</p>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-wrap gap-3">
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
            <CheckCircle className="h-3 w-3 mr-1" />
            Referral Program Active
          </Badge>
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
          >
            <Crown className="h-3 w-3 mr-1" />
            20% Commission Rate
          </Badge>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
            <Wallet className="h-3 w-3 mr-1" />
            Wallet Balance: ${referralStats.walletBalance.toFixed(2)}
          </Badge>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="dashboard-card border-l-4 border-l-purple-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Total Referrals
              </CardTitle>
              <div className="text-2xl font-bold mt-1">{referralStats.totalReferrals}</div>
            </div>
            <Users className="h-8 w-8 text-purple-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{referralStats.activeReferrals} active subscribers</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-green-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Total Earnings
              </CardTitle>
              <div className="text-2xl font-bold mt-1">${referralStats.totalEarnings.toFixed(2)}</div>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">All-time commission earnings</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-blue-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Monthly Earnings
              </CardTitle>
              <div className="text-2xl font-bold mt-1">${referralStats.monthlyEarnings.toFixed(2)}</div>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">This month's commissions</p>
          </CardContent>
        </Card>

        <Card className="dashboard-card border-l-4 border-l-orange-500">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Wallet Balance
              </CardTitle>
              <div className="text-2xl font-bold mt-1">${referralStats.walletBalance.toFixed(2)}</div>
            </div>
            <Wallet className="h-8 w-8 text-orange-500" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Available for withdrawal</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="user-referral" className="w-full">
        <TabsList className="grid w-full grid-cols-4 bg-muted/30 h-12">
          <TabsTrigger value="user-referral" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <Users className="h-4 w-4" />
            User Referrals
          </TabsTrigger>
          <TabsTrigger
            value="offline-program"
            className="flex items-center gap-2 data-[state=active]:bg-background h-10"
          >
            <Target className="h-4 w-4" />
            Offline Program
          </TabsTrigger>
          <TabsTrigger value="wallet" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <Wallet className="h-4 w-4" />
            Wallet
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <TrendingUp className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* User Referral Program */}
        <TabsContent value="user-referral" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Referral Link */}
            <Card className="dashboard-card lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Gift className="h-5 w-5 text-primary" />
                  Your Referral Link
                </CardTitle>
                <CardDescription>Share this link to earn 20% commission on every referral</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input value={referralLink} readOnly className="font-mono text-sm" />
                  <Button onClick={copyReferralLink} variant="outline" size="icon">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800">
                  <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <AlertDescription className="text-blue-700 dark:text-blue-300">
                    <strong>How it works:</strong> When someone signs up using your link and purchases a plan, you earn
                    20% commission. You'll also earn 20% every month when they renew their subscription.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 rounded-lg border bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
                    <h3 className="font-medium text-green-800 dark:text-green-400 mb-2">Pro Plan Referral</h3>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Earn <strong>$19.8/month</strong> per referral
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20">
                    <h3 className="font-medium text-purple-800 dark:text-purple-400 mb-2">Advanced Plan Referral</h3>
                    <p className="text-sm text-purple-700 dark:text-purple-300">
                      Earn <strong>$59.8/month</strong> per referral
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Performance</CardTitle>
                <CardDescription>Your referral program statistics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Conversion Rate</span>
                    <span className="font-medium">{referralStats.conversionRate.toFixed(2)} %</span>
                  </div>
                  <Progress value={referralStats.conversionRate} className="h-2" />
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Signups</span>
                    <span className="font-medium">{referralStats.totalReferrals}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Conversions</span>
                    <span className="font-medium">{referralStats.activeReferrals}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Offline Referral Program */}
        <TabsContent value="offline-program" className="mt-6 space-y-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Offline Referral Program
              </CardTitle>
              <CardDescription>
                Partner with us to promote Coinvera and earn monthly rewards from $50 to $500
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 dark:from-purple-950/20 dark:to-pink-950/20 dark:border-purple-800">
                <Crown className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                <AlertDescription className="text-purple-700 dark:text-purple-300">
                  <strong>Premium Partnership Program:</strong> Integrate Coinvera into your public tools, bots,
                  websites, or platforms and earn substantial monthly rewards based on performance.
                </AlertDescription>
              </Alert>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Eligibility Criteria */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Eligibility Criteria</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 rounded-lg border">
                      <Github className="h-5 w-5 text-gray-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium">Public Project</h4>
                        <p className="text-sm text-muted-foreground">
                          Own a public project on GitHub or similar platform
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 rounded-lg border">
                      <Users className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium">Active Audience</h4>
                        <p className="text-sm text-muted-foreground">
                          Have an active audience on Discord, Telegram, or YouTube
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reward Structure */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Monthly Rewards</h3>
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200 dark:border-green-800">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-green-800 dark:text-green-400">Starter</span>
                        <span className="text-lg font-bold text-green-800 dark:text-green-400">$50 - $150</span>
                      </div>
                      <p className="text-sm text-green-700 dark:text-green-300 mt-1">Basic integration & promotion</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/20 dark:to-cyan-900/20 border border-blue-200 dark:border-blue-800">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-blue-800 dark:text-blue-400">Growth</span>
                        <span className="text-lg font-bold text-blue-800 dark:text-blue-400">$150 - $300</span>
                      </div>
                      <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">Active promotion & engagement</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-purple-800 dark:text-purple-400">Premium</span>
                        <span className="text-lg font-bold text-purple-800 dark:text-purple-400">$300 - $500</span>
                      </div>
                      <p className="text-sm text-purple-700 dark:text-purple-300 mt-1">High-impact partnerships</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Application Section */}
              <div className="p-6 rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900/50 dark:to-gray-800/50 border">
                <h3 className="text-lg font-semibold mb-4">How to Apply</h3>
                <p className="text-muted-foreground mb-4">
                  Ready to partner with us? Contact our team through any of the following channels:
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <Button variant="outline" className="justify-start h-auto p-4" asChild>
                    <a href="mailto:rewards@coinvera.io">
                      <Mail className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">Email Us</div>
                        <div className="text-sm text-muted-foreground">rewards@coinvera.io</div>
                      </div>
                    </a>
                  </Button>
                  <Button variant="outline" className="justify-start h-auto p-4" asChild>
                    <a href="https://t.me/coinvera" target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-5 w-5 mr-3" />
                      <div className="text-left">
                        <div className="font-medium">Telegram</div>
                        <div className="text-sm text-muted-foreground">@coinvera</div>
                      </div>
                    </a>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wallet */}
        <TabsContent value="wallet" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Wallet Balance */}
            <Card className="dashboard-card lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" />
                  Coinvera Wallet
                </CardTitle>
                <CardDescription>Manage your referral earnings and withdrawals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border border-blue-200 dark:border-blue-800">
                  <div className="text-center space-y-2">
                    <p className="text-sm text-blue-700 dark:text-blue-300">Available Balance</p>
                    <p className="text-3xl font-bold text-blue-800 dark:text-blue-400">
                      ${referralStats.walletBalance.toFixed(2)}
                    </p>
                    {/* <p className="text-sm text-blue-600 dark:text-blue-400">Pending: ${referralStats.pendingPayouts}</p> */}
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Withdrawal Options</h3>
                  <div className="grid gap-3 md:grid-cols-3">
                    <Button
                      variant="outline"
                      className="h-auto p-4 flex-col gap-2"
                      onClick={() => handleWithdraw("solana")}
                    >
                      {/* <Coins className="h-6 w-6 text-purple-600" /> */}
                      <img src="/sol-icon.svg?height=24&width=24" alt="Solana" className="h-6 w-6" />
                      <span className="font-medium">Solana</span>
                      <span className="text-xs text-muted-foreground">Fast & Low Fees</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-auto p-4 flex-col gap-2"
                      onClick={() => handleWithdraw("bsc")}
                    >
                      {/* <Coins className="h-6 w-6 text-yellow-600" /> */}
                      <img src="/bnb-icon.svg?height=24&width=24" alt="BNB" className="h-6 w-6" />
                      <span className="font-medium">BSC</span>
                      <span className="text-xs text-muted-foreground">Popular & Reliable</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="h-auto p-4 flex-col gap-2"
                      onClick={() => handleWithdraw("tron")}
                    >
                      {/* <Coins className="h-6 w-6 text-red-600" /> */}
                      <img src="/tron-icon.svg?height=24&width=24" alt="Tron" className="h-6 w-6" />
                      <span className="font-medium">Tron</span>
                      <span className="text-xs text-muted-foreground">Zero Fees</span>
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <h3 className="font-semibold">Use Balance for Subscription</h3>
                  <Button variant="outline" className="w-full justify-start" onClick={handleRenewPlan}>
                    <CreditCard className="h-4 w-4 mr-2" />
                    Renew Plan with Wallet Balance
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card className="dashboard-card">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Recent withdrawal requests</CardTitle>
                <CardDescription>Your latest wallet activity</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {user.withdrawal.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 5)
                .map((request, index) => (
                  <div key={index} className={`flex items-center justify-between p-3 rounded-lg border ${
                    request.state === 'pending' ? 'bg-amber-200 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200' : ''
                  }`}>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Withdrawal request</p>
                      <p className="text-xs text-muted-foreground">{new Date(request.date).toDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          // transaction.amount.startsWith("+") ? "text-green-600" : 
                          "text-red-600",
                        )}
                      >
                        ${request.amount}
                      </p>
                      <Badge variant={request.state === "completed" ? "secondary" : "outline"} className="text-xs">
                        {request.state}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="mt-6">
          <Card className="dashboard-card">
            <CardHeader>
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Referral History
              </CardTitle>
              <CardDescription>Track all your referrals and their performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {referralHistory.map((referral) => (
                  <div
                    key={referral.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <UserIcon className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{referral.email}</p>
                        <p className="text-sm text-muted-foreground capitalize">
                          {referral.plan} Plan • Upgraded {new Date(referral.date).toUTCString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-green-600">${referral.earning.toFixed(2)}</p>
                      <Badge variant={referral.status? "secondary" : "outline"} className="text-xs">
                        {referral.status? "Active": "Cancelled"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>


      {/* Withdrawal Modal */}
      <Dialog open={withdrawalModal} onOpenChange={setWithdrawalModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Coins className="h-5 w-5 text-primary" />
              Withdraw Funds
            </DialogTitle>
            <DialogDescription>Withdraw your earnings to your cryptocurrency wallet</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Cryptocurrency</Label>
              <Select
                value={withdrawalForm.network}
                onValueChange={(value) => setWithdrawalForm({ ...withdrawalForm, network: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select cryptocurrency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="solana">
                    <div className="flex items-center gap-2">
                      {/* <Coins className="h-4 w-4 text-purple-600" /> */}
                      <img src="/sol-icon.svg?height=24&width=24" alt="Solana" className="h-4 w-4" />
                      Solana
                    </div>
                  </SelectItem>
                  <SelectItem value="bsc">
                    <div className="flex items-center gap-2">
                      {/* <Coins className="h-4 w-4 text-yellow-600" /> */}
                      <img src="/bnb-icon.svg?height=24&width=24" alt="BSC" className="h-4 w-4" />
                      BSC
                    </div>
                  </SelectItem>
                  <SelectItem value="tron">
                    <div className="flex items-center gap-2">
                      {/* <Coins className="h-4 w-4 text-red-600" /> */}
                      <img src="/tron-icon.svg?height=24&width=24" alt="Tron" className="h-4 w-4" />
                      Tron
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Wallet Address</Label>
              <Input
                id="address"
                placeholder={`Enter your ${withdrawalForm.network || "wallet"} address`}
                value={withdrawalForm.address}
                onChange={(e) => setWithdrawalForm({ ...withdrawalForm, address: e.target.value })}
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">Amount (USD)</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0.00"
                value={withdrawalForm.amount}
                onChange={(e) => setWithdrawalForm({ ...withdrawalForm, amount: Number(e.target.value) })}
                max={referralStats.walletBalance}
              />
              <p className="text-xs text-muted-foreground">Available balance: ${referralStats.walletBalance.toFixed(2)}</p>
            </div>

            <Alert className="bg-yellow-50 border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-800">
              <Info className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <AlertDescription className="text-yellow-700 dark:text-yellow-300">
                Withdrawals are processed within 24-48 hours. Network fees may apply.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setWithdrawalModal(false)}>
              Cancel
            </Button>
            <Button onClick={submitWithdrawal} className="bg-primary" disabled={!withdrawalForm.address || withdrawalForm.amount > referralStats.walletBalance}>
              { isLoading? "Submitting..." : "Submit Withdrawal" }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Plan Renewal Modal */}
      <Dialog open={renewalModal} onOpenChange={setRenewalModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Renew Subscription Plan
            </DialogTitle>
            <DialogDescription>Use your wallet balance to renew or upgrade your subscription</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-700 dark:text-blue-300">Available Balance</span>
                <span className="font-bold text-blue-800 dark:text-blue-400">${referralStats.walletBalance.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="plan">Select Plan</Label>
              <Select value={selectedPlan} onValueChange={setSelectedPlan}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a subscription plan" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(PLAN_INFO).filter(([key, plan]) => key !== "free").map(([key, plan]) => {
                    return (
                      <SelectItem key={key} value={key}>
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col items-start">
                            <div className="font-medium">{plan.name} Plan</div>
                            <div className="text-xs text-muted-foreground">{plan.description}</div>
                          </div>
                          <div className="text-sm font-bold ml-4">${plan.price}/mo</div>
                        </div>
                      </SelectItem>
                    )})
                  }
                </SelectContent>
              </Select>
            </div>

            {selectedPlan && (
              <div className="p-4 rounded-lg border bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-green-700 dark:text-green-300">Plan Cost</span>
                  <span className="font-bold text-green-800 dark:text-green-400">
                    ${PLAN_INFO[selectedPlan as PlanLevel].price}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-sm text-green-700 dark:text-green-300">Remaining Balance</span>
                  <span className="font-bold text-green-800 dark:text-green-400">
                    ${(referralStats.walletBalance - PLAN_INFO[selectedPlan as PlanLevel].price).toFixed(2)}
                  </span>
                </div>
              </div>
            )}

            <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-800">
              <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <AlertDescription className="text-blue-700 dark:text-blue-300">
                Your subscription will be renewed immediately and you'll have access to all plan features.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRenewalModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={submitPlanRenewal}
              className="bg-primary"
              disabled={!selectedPlan || isLoading || selectedPlan ===  user.plan.level || PLAN_INFO[selectedPlan as PlanLevel].price > referralStats.walletBalance}
            >
              { isLoading? "Upgrading..." : "Upgrade Plan" }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
