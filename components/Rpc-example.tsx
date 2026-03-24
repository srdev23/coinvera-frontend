"use client"

import { useAuth } from "@/components/AuthProvider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Copy, Terminal, Code, Book, ExternalLink, CheckCircle, Globe, Link as LinkIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

export default function GetTokenAccountBalanceEndpoint() {
  const { user } = useAuth()
  const { toast } = useToast()

  if (!user) return null

  const SOLANA_RPC_ENDPOINT = process.env.NEXT_PUBLIC_SOLANA_RPC_ENDPOINT || "https://rpc.coinvera.io"

  const examples = {
    curl: `curl -X POST "${SOLANA_RPC_ENDPOINT}/?x-api-key=your-coinvera-x-api-key" \\
    -H "Content-Type: application/json" \\
    -d '{
      "jsonrpc": "2.0",
      "id": 1,
      "method": "getTokenAccountBalance",
      "params": [
        "G4W4MYAETYHYUnARsydMzcyrY5gLfse3pXrg2rR2wang",
        {
          "commitment": "confirmed"
        }
      ]
    }'`,
  
    javascript: `const fetch = require('node-fetch');
  
  async function getTokenAccountBalance(rpcUrl) {
    try {
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'getTokenAccountBalance',
          params: [
            'G4W4MYAETYHYUnARsydMzcyrY5gLfse3pXrg2rR2wang',
            {
              commitment: 'confirmed'
            }
          ]
        }),
      });
  
      const data = await response.json();
  
      // Print the exact full response
      console.log('Full RPC Response:');
      console.log(JSON.stringify(data, null, 2));
  
      return data;
    } catch (error) {
      console.error('Error getting balance:', error.message);
      return null;
    }
  }
  
  // Example usage
  const RPC_URL = '${SOLANA_RPC_ENDPOINT}/?x-api-key=your-coinvera-x-api-key';
  getTokenAccountBalance(RPC_URL);`,
  
    python: `import requests
  import json
  
  def get_token_account_balance(rpc_url):
      try:
          response = requests.post(
              rpc_url,
              headers={
                  'Content-Type': 'application/json',
              },
              json={
                  'jsonrpc': '2.0',
                  'id': 1,
                  'method': 'getTokenAccountBalance',
                  'params': [
                      'G4W4MYAETYHYUnARsydMzcyrY5gLfse3pXrg2rR2wang',
                      {
                          'commitment': 'confirmed'
                      }
                  ]
              }
          )
  
          data = response.json()
  
          # Print the exact full response
          print('Full RPC Response:')
          print(json.dumps(data, indent=2))
  
          return data
  
      except Exception as error:
          print(f'Error getting balance: {error}')
          return None
  
  # Example usage
  RPC_URL = '${SOLANA_RPC_ENDPOINT}/?x-api-key=your-coinvera-x-api-key';
  get_token_account_balance(RPC_URL)`
  }
  
  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast({ title: "Code copied", description: "Example code has been copied to the clipboard" })
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {/* Left Card: Code Examples */}
  <Card className="dashboard-card">
    <CardHeader>
      <CardTitle className="text-xl font-semibold flex items-center gap-2">
        <LinkIcon className="h-5 w-5 text-primary" />
        Solana RPC Example using getTokenAccountBalance
      </CardTitle>
      <CardDescription>
        Request and response structure to retrieve token account balance using Solana RPC.
      </CardDescription>
      <p className="text-sm text-muted-foreground mt-3">
  For more info, see the official{' '}
  <Link
    href="https://docs.coinvera.io/integration/solana/rpc"
    target="_blank"
    rel="noopener noreferrer"
    className="underline inline-flex items-center gap-1"
  >
    <strong>Solana RPC docs</strong> <ExternalLink className="h-3 w-3" />
  </Link>
  .
</p>

    </CardHeader>
    <CardContent>
      <Tabs defaultValue="curl" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-muted/30 h-12">
          <TabsTrigger value="curl" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <Terminal className="h-4 w-4" />
            <span className="hidden sm:inline">cURL</span>
          </TabsTrigger>
          <TabsTrigger value="javascript" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <img src="/javascript-icon.svg" className="h-4 w-4" alt="JavaScript" />
            <span className="hidden sm:inline">JavaScript</span>
          </TabsTrigger>
          <TabsTrigger value="python" className="flex items-center gap-2 data-[state=active]:bg-background h-10">
            <img src="/python-icon.svg" className="h-4 w-4" alt="Python" />
            <span className="hidden sm:inline">Python</span>
          </TabsTrigger>
        </TabsList>
        {Object.entries(examples).map(([lang, code]) => (
          <TabsContent key={lang} value={lang} className="relative mt-6">
            <div className="relative">
              <pre className="rounded-lg bg-muted/30 p-6 overflow-x-auto font-mono text-sm border leading-relaxed">
                {code}
              </pre>
              <Button
                variant="outline"
                size="sm"
                className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm"
                onClick={() => copyCode(code)}
              >
                <Copy className="h-4 w-4 mr-2" /> Copy
              </Button>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </CardContent>
  </Card>

  {/* Right Card: Response Format */}
  <Card className="bg-muted/20 border">
    <CardHeader>
      <CardTitle className="text-lg font-semibold">RPC Success Response Format</CardTitle>
      <CardDescription>Example response from getTokenAccountBalance</CardDescription>
    </CardHeader>
    <CardContent>
      <pre className="rounded-lg bg-muted/30 p-4 overflow-x-auto font-mono text-sm border leading-relaxed">
{`{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "context": {
      "slot": 355178140,
      "apiVersion": "2.2.7"
    },
    "value": {
      "lamports": 196248541,
      "data": ["", "base64"],
      "owner": "11111111111111111111111111111111",
      "executable": false,
      "rentEpoch": 18446744073709552000,
      "space": 0
    }
  }
}`}
      </pre>
    
    </CardContent>
  </Card>
</div>

  )
}