"use client"

import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Copy, Terminal, Code, Book, ExternalLink, CheckCircle, Globe, Link as LinkIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import GetTokenAccountBalanceEndpoint from "@/components/Rpc-example"

export default function Endpoint() {
  const { user } = useAuth()
  const { toast } = useToast()

  if (!user) {
    return null
  }

  /* ------------------------------ REST PRICE API ------------------------------ */
  const PRICE_API_ENDPOINT =
    process.env.NEXT_PUBLIC_PRICE_API_ENDPOINT || "http://localhost:5000"
  const priceApiEndpoint = `${PRICE_API_ENDPOINT}/api/v1/price?ca={token_address}`

  /* ------------------------------ SOLANA RPC API ------------------------------ */
  const SOLANA_RPC_ENDPOINT =
    process.env.NEXT_PUBLIC_SOLANA_RPC_ENDPOINT ||
    "https://rpc.coinvera.io" // Fallback just in‑case env var is missing

  /* --------------------------------------------------------------------------- */
  const apiKey = user.plan.apiKey

  /* --------------------------- REST Price API examples --------------------------- */
  const examples = {
    curl: `curl -X GET \"${priceApiEndpoint}\" \\\n  -H \"x-api-key: ${apiKey}\" \\\n  -H \"Content-Type: application/json\"`,
    javascript: `// Using fetch API
const response = await fetch(\"${priceApiEndpoint}\", {
  method: \"GET\",
  headers: {
    \"x-api-key\": \"${apiKey}\",
    \"Content-Type\": \"application/json\"
  }
});

const data = await response.json();
console.log(data);

// Using axios
import axios from 'axios';

const response = await axios.get(\"${priceApiEndpoint}\", {
  headers: {
    \"x-api-key\": \"${apiKey}\",
    \"Content-Type\": \"application/json\"
  }
});

console.log(response.data);`,
    python: `import requests
import json

# API configuration
url = \"${priceApiEndpoint}\"
headers = {
    \"x-api-key\": \"${apiKey}\",
    \"Content-Type\": \"application/json\"
}

# Make the request
response = requests.get(url, headers=headers)

# Handle the response
if response.status_code == 200:
    data = response.json()
    print(json.dumps(data, indent=2))
else:
    print(f\"Error: {response.status_code} - {response.text}\")`,
  }

  /* ----------------------------- Solana RPC example ---------------------------- */
  const rpcExample = `curl -X POST \"${SOLANA_RPC_ENDPOINT}\" \\\n  -H \"Content-Type: application/json\" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "getTokenAccountBalance",
    "params": [
      "<TOKEN_ACCOUNT_ADDRESS>"
    ]
  }'`

  /* ------------------------------ Helpers ------------------------------ */


  const copyText = (text: string, description: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied!",
      description,
    })
  }

  const PLAN_INFO = {
    free: {
      rateLimit: "100 requests/day",
      totalCredits: 100,
    },
    pro: {
      rateLimit: "1,000 requests/day",
      totalCredits: 1000,
    },
    advanced: {
      rateLimit: "10,000 requests/day",
      totalCredits: 10000,
    },
  } as const

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Book className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight">API Documentation</h1>
            <p className="text-lg text-muted-foreground">
              Complete guide to integrating with our cryptocurrency REST &amp; Solana RPC APIs
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge
            variant="secondary"
            className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
          >
            <CheckCircle className="h-3 w-3 mr-1" />
            REST API
          </Badge>
          <Badge
            variant="secondary"
            className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
          >
            <Globe className="h-3 w-3 mr-1" />
            JSON Response
          </Badge>
          <Badge
            variant="secondary"
            className="bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400"
          >
            99.9% Uptime
          </Badge>
        </div>
      </div>

      <Card className="dashboard-card border-l-4 border-l-primary">
  <CardHeader>
    <CardTitle className="text-xl font-semibold flex items-center gap-2">
      <Terminal className="h-5 w-5 text-primary" />
      Quick Start
    </CardTitle>
    <CardDescription className="text-base">
      Get started with our REST price API in seconds. Copy the endpoint and start making requests. 
    </CardDescription>
    <p className="text-sm text-muted-foreground mt-3">
  For detailed guide, see the official{' '}
  <Link
    href="https://docs.coinvera.io/"
    target="_blank"
    rel="noopener noreferrer"
    className="underline inline-flex items-center gap-1"
  >
    <strong>Solana docs</strong> <ExternalLink className="h-3 w-3" />
  </Link>
  .
</p>
  </CardHeader>
  <CardContent className="space-y-6">
    {/* Section: API Endpoints */}
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-muted-foreground tracking-wider uppercase">
        API Endpoints
      </h3>
      <div className="grid gap-4 md:grid-cols-2">
        {/* REST BASE URL */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">
            REST Base URL
          </label>
          <div className="flex items-center space-x-2">
            <code className="rounded bg-muted/30 px-3 py-2 font-mono text-sm flex-1 border overflow-x-auto">
              {PRICE_API_ENDPOINT}
            </code>
            <Button
              variant="outline"
              size="icon"
              onClick={() => copyText(PRICE_API_ENDPOINT, "Base URL copied to clipboard")}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* SOLANA RPC URL */}
        <div>
          <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">
            Solana RPC URL
          </label>
          <div className="flex items-center space-x-2">
            <code className="rounded bg-muted/30 px-3 py-2 font-mono text-sm flex-1 border overflow-x-auto">
              {SOLANA_RPC_ENDPOINT}
            </code>
            <Button
              variant="outline"
              size="icon"
              onClick={() => copyText(SOLANA_RPC_ENDPOINT, "RPC URL copied to clipboard")}
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>

    {/* Section: Authentication */}
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-muted-foreground tracking-wider uppercase">
        Authentication
      </h3>
      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase mb-1 block">
          Your API Key
        </label>
        <div className="flex items-center space-x-2">
          <code className="rounded bg-muted/30 px-3 py-2 font-mono text-sm flex-1 border overflow-x-auto">
            {user.plan.apiKey.substring(0, 8)}...{user.plan.apiKey.substring(user.plan.apiKey.length - 4)}
          </code>
          <Button
            variant="outline"
            size="icon"
            onClick={() => copyText(user.plan.apiKey, "API key copied to clipboard")}
          >
            <Copy className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  </CardContent>
</Card>

      {/* Authentication */}
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Authentication</CardTitle>
          <CardDescription className="text-base">
            All REST API requests require authentication using your API key in the request headers. Solana RPC
            requests do <strong>not</strong> require an API key.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-muted/20 border">
            <h3 className="font-medium mb-2">Required Header (REST only)</h3>
            <code className="block bg-muted/30 p-3 rounded border font-mono text-sm">
              x-api-key: {user.plan.apiKey}
            </code>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-lg border">
              <h4 className="font-medium text-green-600 dark:text-green-400 mb-2">✓ Correct Usage</h4>
              <code className="text-xs text-muted-foreground">Include the x-api-key header in all REST requests</code>
            </div>
            <div className="p-4 rounded-lg border">
              <h4 className="font-medium text-red-600 dark:text-red-400 mb-2">✗ Common Mistake</h4>
              <code className="text-xs text-muted-foreground">Don't include the API key in URL parameters</code>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Examples */}
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="text-xl font-semibold flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            Price API – Code Examples
          </CardTitle>
          <CardDescription className="text-base">
            Ready-to-use code examples in popular programming languages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="curl" className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-muted/30 h-12">
              <TabsTrigger
                value="curl"
                className="flex items-center gap-2 data-[state=active]:bg-background h-10"
              >
                <Terminal className="h-4 w-4" />
                <span className="hidden sm:inline">cURL</span>
              </TabsTrigger>
              <TabsTrigger
                value="javascript"
                className="flex items-center gap-2 data-[state=active]:bg-background h-10"
              >
                <img src="/javascript-icon.svg?height=16&width=16" alt="JavaScript" className="h-4 w-4" />
                <span className="hidden sm:inline">JavaScript</span>
              </TabsTrigger>
              <TabsTrigger
                value="python"
                className="flex items-center gap-2 data-[state=active]:bg-background h-10"
              >
                <img src="/python-icon.svg?height=16&width=16" alt="Python" className="h-4 w-4" />
                <span className="hidden sm:inline">Python</span>
              </TabsTrigger>
            </TabsList>
            {Object.entries(examples).map(([language, code]) => (
              <TabsContent key={language} value={language} className="relative mt-6">
                <div className="relative">
                  <pre className="rounded-lg bg-muted/30 p-6 overflow-x-auto font-mono text-sm border leading-relaxed">
                    {code}
                  </pre>
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm"
                    onClick={() => copyText(code, "Code has been copied to the clipboard")}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

    {/* --- Solana RPC Tabs and Response --- */}
          <GetTokenAccountBalanceEndpoint />


      {/* API Reference Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Price Endpoint Details */}
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Price Endpoint Reference</CardTitle>
            <CardDescription>Detailed information about our price API endpoint.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-muted/20 border">
                <div className="flex items-center gap-2 mb-2">
                  <Badge
                    variant="secondary"
                    className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                  >
                    GET
                  </Badge>
                  <code className="font-mono text-sm">/api/v1/price</code>
                </div>
                <p className="text-sm text-muted-foreground">
                  Retrieve real-time price data for cryptocurrency tokens.
                </p>
              </div>

              <div>
                <h4 className="font-medium mb-3">Query Parameters</h4>
                <div className="space-y-3">
                  <div className="p-3 rounded border">
                    <div className="flex items-center gap-2 mb-1">
                      <code className="font-mono text-sm font-medium">ca</code>
                      <Badge variant="destructive" className="text-xs">
                        Required
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Token contract address (string)</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Response Headers</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <code>Content-Type</code>
                    <span className="text-muted-foreground">application/json</span>
                  </div>
                  <div className="flex justify-between">
                    <code>X-RateLimit-Remaining</code>
                    <span className="text-muted-foreground">Number of requests left</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price Response Format */}
        <Card className="dashboard-card">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">Price Response Format</CardTitle>
            <CardDescription>Example response structure and data types.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="font-medium mb-3">Success Response (200)</h4>
              <pre className="rounded-lg bg-muted/30 p-4 overflow-x-auto font-mono text-sm border leading-relaxed">
{`{
  "dex": "PumpFun",
  "priceInSol": 2.7962468027859783e-8,
  "priceInUsd": 0.0000037421349144749406,
  "timestamp": "2024-01-15T10:30:00Z",
  "volume24h": 125000.50,
  "marketCap": 1500000.00
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-3">Error Response (400/401/429)</h4>
              <pre className="rounded-lg bg-red-50 dark:bg-red-950/20 p-4 overflow-x-auto font-mono text-sm border border-red-200 dark:border-red-800 leading-relaxed">
{`{
  "error": "Invalid token address",
  "code": "INVALID_TOKEN",
  "message": "The provided token address is not valid"
}`}
              </pre>
            </div>

            <div>
              <h4 className="font-medium mb-3">Status Codes</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <Badge
                    variant="secondary"
                    className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                  >
                    200
                  </Badge>
                  <span className="text-muted-foreground">Success</span>
                </div>
                <div className="flex justify-between items-center">
                  <Badge
                    variant="secondary"
                    className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
                  >
                    400
                  </Badge>
                  <span className="text-muted-foreground">Bad Request</span>
                </div>
                <div className="flex justify-between items-center">
                  <Badge
                    variant="secondary"
                    className="bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
                  >
                    401
                  </Badge>
                  <span className="text-muted-foreground">Unauthorized</span>
                </div>
                <div className="flex justify-between items-center">
                  <Badge
                    variant="secondary"
                    className="bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400"
                  >
                    429
                  </Badge>
                  <span className="text-muted-foreground">Rate Limited</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rate Limits */}
      <Card className="dashboard-card">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Rate Limits &amp; Best Practices</CardTitle>
          <CardDescription>
            Understanding rate limits and how to optimize your REST API usage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h3 className="font-medium">Current Plan Limits</h3>
              <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium">Plan: {user.plan.level}</span>
                  <Badge variant="secondary">
                    {PLAN_INFO[user.plan.level as keyof typeof PLAN_INFO].rateLimit}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  {PLAN_INFO[user.plan.level as keyof typeof PLAN_INFO].totalCredits.toLocaleString()} requests per
                  day
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="font-medium">Best Practices</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Implement exponential backoff for retries</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Cache REST responses when possible</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Monitor rate limit headers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Use batch requests when available</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Support */}
      <Card className="dashboard-card">
  <CardHeader>
    <CardTitle className="text-xl font-semibold">Need Help?</CardTitle>
    <CardDescription>Get support and additional resources for API integration.</CardDescription>
  </CardHeader>
  <CardContent>
    <div className="grid gap-4 md:grid-cols-3">
      <a
        href={process.env.NEXT_PUBLIC_API_STATUS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Button variant="outline" className="h-auto p-4 flex-col gap-2 w-full">
          <ExternalLink className="h-5 w-5" />
          <div className="text-center">
            <div className="font-medium">API Status</div>
            <div className="text-xs text-muted-foreground">Check service status</div>
          </div>
        </Button>
      </a>

      <a
        href={process.env.NEXT_PUBLIC_DOCS_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Button variant="outline" className="h-auto p-4 flex-col gap-2 w-full">
          <Book className="h-5 w-5" />
          <div className="text-center">
            <div className="font-medium">Full Documentation</div>
            <div className="text-xs text-muted-foreground">Complete API reference</div>
          </div>
        </Button>
      </a>

      <a
        href={process.env.NEXT_PUBLIC_SUPPORT_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Button variant="outline" className="h-auto p-4 flex-col gap-2 w-full">
          <Terminal className="h-5 w-5" />
          <div className="text-center">
            <div className="font-medium">Contact Support</div>
            <div className="text-xs text-muted-foreground">Get technical help</div>
          </div>
        </Button>
      </a>
    </div>
  </CardContent>
</Card>
    </div>
  )
}
