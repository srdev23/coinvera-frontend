"use client"

import { useState } from "react"
import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Copy, Eye, EyeOff, Key, RefreshCw, Shield, AlertTriangle, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function ApiKey() {
  const { user, setUser } = useAuth()
  const { toast } = useToast()
  const [showApiKey, setShowApiKey] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)

  if (!user) {
    return null
  }

  const toggleApiKeyVisibility = () => {
    setShowApiKey(!showApiKey)
  }

  const copyApiKey = () => {
    navigator.clipboard.writeText(user.plan.apiKey)
    toast({
      title: "API key copied",
      description: "Your API key has been copied to the clipboard",
    })
  }

  const regenerateApiKey = async () => {
    setIsRegenerating(true)

    const token = localStorage.getItem("token")
    const res = await fetch("/api/user/update/apikey", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
    const data = await res.json()
    setIsRegenerating(false)
    if (res.status === 200) {
      setUser(data.user)
      toast({
        title: "API key regenerated",
        description: "Your new API key has been generated successfully",
      })
    } else {
      toast({
        variant: "destructive",
        title: "Generating new API key failed",
        description: data.error,
      })
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <Key className="h-8 w-8 text-primary" />
          API Key Management
        </h1>
        <p className="text-lg text-muted-foreground">
          Securely manage your API authentication key for accessing our services.
        </p>
      </div>

      {/* Security Alert */}
      <Alert className="bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
        <AlertTitle className="text-amber-800 dark:text-amber-200 font-semibold">Security Notice</AlertTitle>
        <AlertDescription className="text-amber-700 dark:text-amber-300">
          Your API key is a secret credential. Never share it publicly or store it in client-side code. Treat it like a
          password and keep it secure.
        </AlertDescription>
      </Alert>

      {/* API Key Card */}
      <Card className="dashboard-card">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <CardTitle className="text-xl font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Your API Key
              </CardTitle>
              <CardDescription className="text-base">
                Use this key to authenticate your API requests.
                <span className="block mt-1 text-sm">
                  Created on <span className="font-medium">{new Date(user.createdAt).toLocaleDateString()}</span>
                </span>
              </CardDescription>
            </div>
            <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
              <CheckCircle className="h-3 w-3 mr-1" />
              Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">API Key</label>
            <div className="flex items-center space-x-3">
              <div className="relative flex-1">
                <Input
                  value={showApiKey ? user.plan.apiKey : "•".repeat(32)}
                  readOnly
                  className="pr-12 font-mono text-sm bg-muted/30 border-2 h-12"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1 h-10 w-10"
                  onClick={toggleApiKeyVisibility}
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">{showApiKey ? "Hide API key" : "Show API key"}</span>
                </Button>
              </div>
              <Button variant="outline" size="icon" onClick={copyApiKey} className="h-12 w-12">
                <Copy className="h-4 w-4" />
                <span className="sr-only">Copy API key</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center p-4 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-primary">{user.plan.level}</div>
              <div className="text-sm text-muted-foreground">Plan Level</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-green-600">Active</div>
              <div className="text-sm text-muted-foreground">Status</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-muted/20">
              <div className="text-2xl font-bold text-blue-600">∞</div>
              <div className="text-sm text-muted-foreground">Valid Until</div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="pt-6 border-t bg-muted/10">
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button variant="destructive" onClick={regenerateApiKey} disabled={isRegenerating} className="flex-1">
              {isRegenerating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Regenerating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Regenerate API Key
                </>
              )}
            </Button>
            <Button variant="outline" className="flex-1">
              Download Key Info
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Security Best Practices */}
      <Card className="dashboard-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Security Best Practices
          </CardTitle>
          <CardDescription className="text-base">
            Follow these guidelines to keep your API key secure and your account protected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-4">
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Environment Variables</h3>
                  <p className="text-sm text-muted-foreground">
                    Store your API key in environment variables, never in your source code.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Server-Side Only</h3>
                  <p className="text-sm text-muted-foreground">
                    Never expose your API key in client-side JavaScript or mobile apps.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/20 flex items-center justify-center">
                  <RefreshCw className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Regular Rotation</h3>
                  <p className="text-sm text-muted-foreground">
                    Regenerate your API key periodically or if you suspect it's been compromised.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                  <Key className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Separate Environments</h3>
                  <p className="text-sm text-muted-foreground">
                    Use different API keys for development, staging, and production environments.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Error Handling</h3>
                  <p className="text-sm text-muted-foreground">
                    Implement proper error handling to avoid exposing your API key in logs.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 p-4 rounded-lg border hover:bg-muted/10 transition-colors">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-900/20 flex items-center justify-center">
                  <Eye className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                </div>
                <div>
                  <h3 className="font-medium mb-1">Monitor Usage</h3>
                  <p className="text-sm text-muted-foreground">
                    Regularly monitor your API usage for any suspicious activity.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
