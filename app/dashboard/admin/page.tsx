"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  MoreHorizontal,
  Search,
  Trash,
  Edit,
  Shield,
  Users,
  Filter,
  Crown,
  AlertTriangle,
  CheckCircle,
  Eye,
  LucideIcon,
  Copy,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type User from "@/models/User"
import { Wallet, DollarSign, ClockIcon, CheckCircle2, XCircle } from "lucide-react"

export default function AdminPage() {
  const { user } = useAuth()
  const { toast } = useToast()

  const [searchTerm, setSearchTerm] = useState("")
  const [planFilter, setPlanFilter] = useState("all")
  const [users, setUsers] = useState<any[] | null>(null)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isChangingPlan, setIsChangingPlan] = useState(false)
  const [newPlan, setNewPlan] = useState("")
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null)
  const [isApprovingWithdrawal, setIsApprovingWithdrawal] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const fetchAllUsers = async () => {
      const res = await fetch("/api/user/fetch-all", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      })
      const data = await res.json()
      setUsers(data.users)
    }
    fetchAllUsers()
  }, [])

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-8">
        <Card className="w-full max-w-md text-center shadow-xl border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
          <CardContent className="pt-12 pb-8">
            <div className="mx-auto w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-6">
              <Shield className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">Access Restricted</h1>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Administrator privileges are required to access this area. Please contact your system administrator if you
              believe this is an error.
            </p>
            <Alert className="mt-6 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                This page contains sensitive administrative functions.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredUsers = users?.filter((user) => {
    const matchesSearch =
      user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user?.email?.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPlan = planFilter === "all" ? true : user.plan.level === planFilter

    return matchesSearch && matchesPlan
  })

  const handleDeleteUser = async (userId: string) => {
    const token = localStorage.getItem("token")
    const del_user = users?.find((user) => user._id === userId)
    const res = await fetch("/api/user/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ email: del_user?.email }),
    })
    const data = await res.json()
    if (res.status === 200) {
      const filteredUsers = users?.filter((user) => user._id !== userId)
      if (filteredUsers) setUsers(filteredUsers)
      toast({
        title: "User deleted",
        description: "The user has been deleted successfully",
      })
    } else {
      toast({
        variant: "destructive",
        title: "Failed to delete",
        description: data.error,
      })
    }
  }

  const handleChangePlan = () => {
    if (!selectedUser || !newPlan) return

    setIsChangingPlan(true)

    // Simulate API call
    setTimeout(() => {
      setIsChangingPlan(false)
      setSelectedUser(null)
      setNewPlan("")

      toast({
        title: "Plan updated",
        description: `User's plan has been updated to ${newPlan}`,
      })
    }, 1000)
  }

  const handleApproveWithdrawal = async () => {
    if (!selectedWithdrawal) return
    if(!users) return;

    setIsApprovingWithdrawal(true)
    const token = localStorage.getItem("token");
    const res = await fetch("/api/user/withdrawal/approve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ userId: selectedWithdrawal.userId, withdrawId: selectedWithdrawal._id }),
    });
    const data = await res.json();

    if (!res.ok) {
      // throw new Error(data.error || "Failed to update plan");
      toast({
        title: data.error,
        description: `Failed the request of withdrawal $${selectedWithdrawal.amount} to ${selectedWithdrawal.receipient} address`,
        variant: "destructive"
      })
      setIsApprovingWithdrawal(false)
      return;
    }
    users.find(user => user._id === selectedWithdrawal.userId).withdrawal.find((w: any) => w._id === selectedWithdrawal._id).state = "competed";
    setIsApprovingWithdrawal(false)
    setSelectedWithdrawal(null)

    toast({
      title: "Withdrawal approved",
      description: `${selectedWithdrawal.network} withdrawal of $${selectedWithdrawal.amount} has been approved and processed.`,
    })
  }

  const formatDate = (dateString: Date) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date)
  }

  const removeTime = (dateString: Date) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
    }).format(date)
  }

  const copyAddress = () => {
    navigator.clipboard.writeText(selectedWithdrawal.receipient);
    toast({
      title: "Address copied",
      description: "The payment address has been copied to your clipboard",
    });
  };

  const totalUsers = users?.length || 0
  const activeUsers = users?.filter((user) => user.plan.level !== "free").length || 0
  const freeUsers = users?.filter((user) => user.plan.level === "free").length || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-8xl mx-4 space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <div className="flex flex-col md:flex-row justify-center gap-4">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-lg">
              <Crown className="h-6 w-6 text-white" />
            </div>
            <h2 className="flex items-center text-4xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-slate-100 dark:to-slate-300 bg-clip-text text-transparent">
              Admin Dashboard
            </h2>
          </div>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Comprehensive user management and system administration tools. Monitor user activity, manage subscriptions,
            and maintain platform security.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <StatCard
            title="Total Users"
            value={totalUsers}
            icon={Users}
            bgColor="bg-blue-100 dark:bg-blue-900/30"
            iconColor="text-blue-600 dark:text-blue-400"
            borderColor="border-l-blue-500"
          />

          <StatCard
            title="Active Subscribers"
            value={activeUsers}
            icon={CheckCircle}
            bgColor="bg-green-100 dark:bg-green-900/30"
            iconColor="text-green-600 dark:text-green-400"
            borderColor="border-l-green-500"
          />

          <StatCard
            title="Free Users"
            value={freeUsers}
            icon={ClockIcon}
            bgColor="bg-amber-100 dark:bg-amber-900/30"
            iconColor="text-amber-600 dark:text-amber-400"
            borderColor="border-l-amber-500"
          />
        </div>

        {/* User Management Section */}
        <Card className="border-0 shadow-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-l-4 border-l-purple-500">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border-b border-slate-200 dark:border-slate-700">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">User Management</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400">
                  Monitor and manage all platform users, their subscriptions, and account status.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {/* Search and Filter Controls */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by name or email address..."
                  className="pl-10 h-12 text-base border-slate-300 dark:border-slate-600 focus:border-purple-500 dark:focus:border-purple-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Filter className="h-4 w-4 text-slate-500" />
                <Select value={planFilter} onValueChange={setPlanFilter}>
                  <SelectTrigger className="w-[200px] h-12 border-slate-300 dark:border-slate-600">
                    <SelectValue placeholder="Filter by plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Plans</SelectItem>
                    <SelectItem value="free">Free Plan</SelectItem>
                    <SelectItem value="pro">Pro Plan</SelectItem>
                    <SelectItem value="advanced">Advanced Plan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Results Summary */}
            <div className="mb-2">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-slate-900 dark:text-slate-100">{filteredUsers?.length || 0}</span>{" "}
                of <span className="font-semibold text-slate-900 dark:text-slate-100">{totalUsers}</span> users
              </p>
            </div>

            {/* Users Table */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-800">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-50 dark:hover:bg-slate-900/50">
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">User Details</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Role & Plan</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                      Subscription Period
                    </TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Credits</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Withdrawal</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300">Activity</TableHead>
                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 w-[100px]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers?.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center h-32">
                        <div className="flex flex-col items-center justify-center space-y-3">
                          <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                            <Users className="h-6 w-6 text-slate-400" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-100">No users found</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                              Try adjusting your search or filter criteria
                            </p>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers?.map((user) => (
                      <TableRow
                        key={user._id as string}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <TableCell>
                          <div className="space-y-1">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{user.name}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="capitalize">
                                {user.role}
                              </Badge>
                              {user.role === "admin" && <Crown className="h-4 w-4 text-amber-500" />}
                            </div>
                            <Badge
                              variant={
                                user.plan.level === "free"
                                  ? "outline"
                                  : user.plan.level === "pro"
                                    ? "secondary"
                                    : "default"
                              }
                              className="capitalize"
                            >
                              {user.plan.level}
                            </Badge>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1 text-sm">
                            <p className="space-x-1">
                              <span className="text-slate-600 dark:text-slate-400 font-medium">From:</span> 
                              <span className="text-slate-500 dark:text-slate-500">{removeTime(user.plan.from_t)}</span>
                            </p>
                            <p className="space-x-1">
                              <span className="text-slate-600 dark:text-slate-400 font-medium">To:</span> 
                              <span className="text-slate-500 dark:text-slate-500">{removeTime(user.plan.to_t)}</span>
                            </p>
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              {user.plan.credits.toLocaleString()}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {(() => {
                            const userWithdrawal = user.withdrawal.find((w: any) => w.state === "pending");
                            if (userWithdrawal) {
                              userWithdrawal.userId = user._id;
                              return (
                                <div className="space-y-2">
                                  {/* <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm text-amber-700 dark:text-amber-400">
                                      Pending
                                    </span>
                                  </div> */}
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button
                                        // size="lg"
                                        // variant="outline"
                                        className="text-xs font-semibold"
                                        onClick={() => setSelectedWithdrawal(userWithdrawal)}
                                      >
                                        <Eye className="h-3 w-3 mr-1 animate-pulse" />
                                        Review
                                      </Button>
                                    </DialogTrigger>
                                    

                                      {selectedWithdrawal && (
                                        <DialogContent className="sm:max-w-lg">
                                      <DialogHeader>
                                        <DialogTitle className="text-xl font-bold flex items-center space-x-2">
                                          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                                            <Wallet className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                                          </div>
                                          <span>Withdrawal Request</span>
                                        </DialogTitle>
                                        <DialogDescription className="text-base">
                                          Review and approve the withdrawal request from{" "}
                                          <span className="font-semibold">{user.name}</span>
                                        </DialogDescription>
                                      </DialogHeader>

                                      
                                        <div className="space-y-6 py-4">
                                          {/* User Information */}
                                          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                                            <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-3">
                                              User Information
                                            </h4>
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                              <div>
                                                <p className="text-slate-600 dark:text-slate-400">Name</p>
                                                <p className="font-medium text-slate-900 dark:text-slate-100">
                                                  {user.name}
                                                </p>
                                              </div>
                                              <div>
                                                <p className="text-slate-600 dark:text-slate-400">Email</p>
                                                <p className="font-medium text-slate-900 dark:text-slate-100">
                                                  {user.email}
                                                </p>
                                              </div>
                                            </div>
                                          </div>

                                          {/* Withdrawal Details */}
                                          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                                            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center">
                                              <DollarSign className="h-4 w-4 mr-2" />
                                              Withdrawal Details
                                            </h4>
                                            <div className="space-y-3">
                                              <div className="flex justify-between items-center">
                                                <span className="text-blue-700 dark:text-blue-300">Amount:</span>
                                                <span className="font-bold text-lg text-blue-900 dark:text-blue-100">
                                                  ${selectedWithdrawal.amount}
                                                </span>
                                              </div>
                                              <div className="flex justify-between items-center">
                                                <span className="text-blue-700 dark:text-blue-300">Currency:</span>
                                                <div className="flex items-center space-x-2">
                                                  <div
                                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                                                      selectedWithdrawal.network === "solana"
                                                        ? "bg-purple-500"
                                                        : selectedWithdrawal.network === "bsc"
                                                          ? "bg-yellow-500"
                                                          : "bg-red-500"
                                                    }`}
                                                  >
                                                    {selectedWithdrawal.network === "solana"
                                                      ? "S"
                                                      : selectedWithdrawal.network === "bsc"
                                                        ? "B"
                                                        : "T"}
                                                  </div>
                                                  <span className="font-medium text-blue-900 dark:text-blue-100">
                                                    {selectedWithdrawal.network}
                                                  </span>
                                                </div>
                                              </div>
                                              <div className="flex flex-col justify-between items-start">
                                                <span className="text-blue-700 dark:text-blue-300">
                                                  Wallet Address:
                                                </span>
                                                <div className="text-right w-full">
                                                  <code className="text-sm bg-white dark:bg-slate-800 px-2 py-1 rounded border break-all">
                                                    {selectedWithdrawal.receipient}
                                                  </code>
                                                  <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="ml-2"
                                                    onClick={copyAddress}
                                                  >
                                                    <Copy className="h-4 w-4" />
                                                    <span className="sr-only">Copy address</span>
                                                  </Button>
                                                </div>
                                              </div>
                                              <div className="flex justify-between items-center">
                                                <span className="text-blue-700 dark:text-blue-300">Requested:</span>
                                                <span className="text-sm text-blue-600 dark:text-blue-400">
                                                  {new Date(selectedWithdrawal.date).toLocaleDateString(
                                                    "en-US",
                                                    {
                                                      year: "numeric",
                                                      month: "short",
                                                      day: "numeric",
                                                      hour: "2-digit",
                                                      minute: "2-digit",
                                                    },
                                                  )}
                                                </span>
                                              </div>
                                            </div>
                                          </div>

                                          {/* Security Notice */}
                                          <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
                                            <ClockIcon className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                                            <AlertDescription className="text-amber-800 dark:text-amber-200">
                                              <span className="font-semibold">Security Notice:</span> Please verify the
                                              wallet address carefully before approving. This action cannot be undone
                                              once processed.
                                            </AlertDescription>
                                          </Alert>
                                        </div>

                                        <DialogFooter className="gap-2">
                                        <Button
                                          variant="outline"
                                          onClick={() => setSelectedWithdrawal(null)}
                                          disabled={isApprovingWithdrawal}
                                        >
                                          <XCircle className="h-4 w-4 mr-2" />
                                          Cancel
                                        </Button>
                                        <Button
                                          onClick={handleApproveWithdrawal}
                                          disabled={isApprovingWithdrawal}
                                          className="bg-green-600 hover:bg-green-700 text-white"
                                        >
                                          {isApprovingWithdrawal ? (
                                            <>
                                              <ClockIcon className="h-4 w-4 mr-2 animate-spin" />
                                              Processing...
                                            </>
                                          ) : (
                                            <>
                                              <CheckCircle2 className="h-4 w-4 mr-2" />
                                              Approve Withdrawal
                                            </>
                                          )}
                                        </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                      )}

                                      
                                  </Dialog>
                                </div>
                              )
                            } else {
                              return (
                                <div className="flex items-center space-x-2">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="text-sm text-slate-500 dark:text-slate-400">No requests</span>
                                </div>
                              )
                            }
                          })()}
                        </TableCell>

                        <TableCell>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-600 dark:text-slate-400 font-medium">Last Login:</span>
                              <span className="text-slate-500 dark:text-slate-500">{("2023-05-12")}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-slate-600 dark:text-slate-400 font-medium">Joined:</span>
                              <span className="text-slate-500 dark:text-slate-500">{formatDate(user.createdAt)}</span>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-slate-100 dark:hover:bg-slate-700"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <DropdownMenuItem
                                    onSelect={(e) => {
                                      e.preventDefault()
                                      setSelectedUser(user)
                                      setNewPlan(user.plan.level)
                                    }}
                                  >
                                    <Edit className="mr-2 h-4 w-4" />
                                    Change Plan
                                  </DropdownMenuItem>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                  <DialogHeader>
                                    <DialogTitle className="text-xl font-bold">Change User Plan</DialogTitle>
                                    <DialogDescription className="text-base">
                                      Update the subscription plan for{" "}
                                      <span className="font-semibold">{selectedUser?.name}</span>. This action will
                                      immediately change their access level and available credits.
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="py-6">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
                                      Select New Plan
                                    </label>
                                    <Select value={newPlan} onValueChange={setNewPlan}>
                                      <SelectTrigger className="h-12">
                                        <SelectValue placeholder="Select a plan" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="free">Free Plan</SelectItem>
                                        <SelectItem value="pro">Pro Plan</SelectItem>
                                        <SelectItem value="advanced">Advanced Plan</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <DialogFooter className="gap-2">
                                    <Button variant="outline" onClick={() => setSelectedUser(null)}>
                                      Cancel
                                    </Button>
                                    <Button
                                      onClick={handleChangePlan}
                                      disabled={isChangingPlan}
                                      className="bg-purple-600 hover:bg-purple-700"
                                    >
                                      {isChangingPlan ? "Updating..." : "Save Changes"}
                                    </Button>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                              <DropdownMenuItem
                                className="text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400"
                                onSelect={(e) => {
                                  e.preventDefault()
                                  handleDeleteUser(user._id as string)
                                }}
                              >
                                <Trash className="mr-2 h-4 w-4" />
                                Delete User
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20">
          <Shield className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <AlertDescription className="text-amber-800 dark:text-amber-200">
            <span className="font-semibold">Security Notice:</span> All administrative actions are logged and monitored.
            Please ensure you have proper authorization before making changes to user accounts.
          </AlertDescription>
        </Alert>
      </div>
    </div>
  )
}

interface StatCardProps {
  title: string
  value: number
  icon: LucideIcon
  bgColor: string
  iconColor: string
  borderColor: string
}

function StatCard({ title, value, icon: Icon, bgColor, iconColor, borderColor }: StatCardProps) {
  return (
    <Card className={`border-0 shadow-lg bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-l-4 ${borderColor}`}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{title}</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
          </div>
          <div className={`w-12 h-12 ${bgColor} rounded-xl flex items-center justify-center`}>
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}