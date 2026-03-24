"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/components/AuthProvider"
import { Plus, Trash2, Webhook, ExternalLink, Copy, Wallet, Coins } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface WebhookData {
  account: string
  mint: string
  url: string
}

interface WebhookForm {
  walletType: "wallet" | "mint" | ""
  address: string
  url: string
}

export default function WebhookPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [webhooks, setWebhooks] = useState<WebhookData[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState<WebhookForm>({ walletType: "", address: "", url: "" })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!user) {
    return null
  }

  // Fetch webhooks on mount
  useEffect(() => {
    setLoading(true)
    setWebhooks(user?.webhookData || [])
    setLoading(false)
  }, [user])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSelectChange = (value: "wallet" | "mint") => {
    setForm({ ...form, walletType: value })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "Address copied successfully",
    })
  }

  const handleAddWebhook = async () => {
    setSubmitting(true)
    setError(null)
    const token = localStorage.getItem("token")

    // Convert form data to the expected format
    const webhookData = {
      account: form.walletType === "wallet" ? form.address : "",
      mint: form.walletType === "mint" ? form.address : "",
      url: form.url,
      action: "add",
    }

    try {
      const res = await fetch("/api/user/update/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(webhookData),
      })

      const data = await res.json()

      if (res.ok) {
        setWebhooks(data.user.webhookData)
        setModalOpen(false)
        setForm({ walletType: "", address: "", url: "" })
        toast({
          title: "Webhook added",
          description: "Your webhook has been successfully added",
        })
      } else {
        setError(data.error || "Failed to add webhook")
      }
    } catch (err) {
      setError("Network error occurred")
    } finally {
      setSubmitting(false)
    }
  }

  const handleRemoveWebhook = async (webhook: WebhookData) => {
    setSubmitting(true)
    const token = localStorage.getItem("token")

    try {
      const res = await fetch("/api/user/update/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...webhook, action: "remove" }),
      })

      const data = await res.json()

      if (res.ok) {
        setWebhooks(data.user.webhookData)
        toast({
          title: "Webhook removed",
          description: "Your webhook has been successfully removed",
        })
      } else {
        setError(data.error || "Failed to remove webhook")
        toast({
          variant: "destructive",
          title: "Error",
          description: data.error || "Failed to remove webhook",
        })
      }
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Network error occurred",
      })
    } finally {
      setSubmitting(false)
    }
  }

  const getWebhookTypeDisplay = (webhook: WebhookData) => {
    if (webhook.account && !webhook.mint) {
      return { type: "Wallet", address: webhook.account, icon: Wallet }
    } else if (webhook.mint && !webhook.account) {
      return { type: "Mint", address: webhook.mint, icon: Coins }
    } else {
      // Legacy format with both fields
      return { type: "Legacy", address: webhook.account || webhook.mint, icon: Wallet }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Webhook Management</h1>
          <p className="text-muted-foreground mt-2">
            Configure webhooks to receive real-time notifications for blockchain events
          </p>
        </div>
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Webhook
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Webhook className="h-5 w-5" />
                Add New Webhook
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Wallet Type</label>
                <Select value={form.walletType} onValueChange={handleSelectChange} disabled={submitting}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select wallet type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wallet">
                      <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4" />
                        <span>Wallet Address</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="mint">
                      <div className="flex items-center gap-2">
                        <Coins className="h-4 w-4" />
                        <span>Mint/Token Address</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Choose whether you want to monitor a wallet address or a specific token/mint address
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {form.walletType === "wallet"
                    ? "Wallet Address"
                    : form.walletType === "mint"
                      ? "Mint/Token Address"
                      : "Address"}
                </label>
                <Input
                  name="address"
                  placeholder={
                    form.walletType === "wallet"
                      ? "Enter wallet address to monitor"
                      : form.walletType === "mint"
                        ? "Enter mint/token contract address"
                        : "Select wallet type first"
                  }
                  value={form.address}
                  onChange={handleInputChange}
                  disabled={submitting || !form.walletType}
                />
                {form.walletType && (
                  <p className="text-xs text-muted-foreground">
                    {form.walletType === "wallet"
                      ? "Monitor all transactions for this wallet address"
                      : "Monitor transactions involving this specific token/mint"}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Webhook URL</label>
                <Input
                  name="url"
                  placeholder="https://your-endpoint.com/webhook"
                  value={form.url}
                  onChange={handleInputChange}
                  disabled={submitting}
                />
                <p className="text-xs text-muted-foreground">
                  Your endpoint URL that will receive webhook notifications
                </p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setModalOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button
                onClick={handleAddWebhook}
                disabled={submitting || !form.walletType || !form.address || !form.url}
              >
                {submitting ? "Adding..." : "Add Webhook"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Webhooks List */}
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            Your Webhooks
          </CardTitle>
          <CardDescription>Manage your webhook endpoints for receiving blockchain notifications</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : webhooks.length === 0 ? (
            <div className="text-center py-12">
              <Webhook className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No webhooks configured</h3>
              <p className="text-muted-foreground mb-4">
                Add your first webhook to start receiving blockchain notifications
              </p>
              <Button onClick={() => setModalOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Your First Webhook
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {webhooks.map((webhook, idx) => {
                const { type, address, icon: Icon } = getWebhookTypeDisplay(webhook)
                return (
                  <Card key={idx} className="border-l-4 border-l-primary">
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-3 flex-1">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="gap-1">
                              <Icon className="h-3 w-3" />
                              {type} #{idx + 1}
                            </Badge>
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              Active
                            </Badge>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-muted-foreground min-w-[80px]">{type}:</span>
                              <code className="text-sm bg-muted px-2 py-1 rounded font-mono flex-1">{address}</code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(address)}
                                className="h-6 w-6 p-0"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-muted-foreground min-w-[80px]">Endpoint:</span>
                              <code className="text-sm bg-muted px-2 py-1 rounded font-mono flex-1">{webhook.url}</code>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(webhook.url, "_blank")}
                                className="h-6 w-6 p-0"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleRemoveWebhook(webhook)}
                          disabled={submitting}
                          className="gap-2 ml-4"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Information Card */}
      <Card className="dashboard-card border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/20">
        <CardHeader>
          <CardTitle className="text-blue-900 dark:text-blue-100">How Webhooks Work</CardTitle>
        </CardHeader>
        <CardContent className="text-blue-800 dark:text-blue-200">
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400">•</span>
              <strong>Wallet Address:</strong> Monitor all transactions for a specific wallet
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400">•</span>
              <strong>Mint/Token Address:</strong> Monitor transactions involving a specific token
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400">•</span>
              Your endpoint will receive POST requests with transaction data
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400">•</span>
              Ensure your webhook URL is publicly accessible and returns 200 OK
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
