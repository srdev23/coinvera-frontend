"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Check, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { NetworkInfo, PaymentToken, PlanInfo } from "@/lib/types";
import { calculateTokenAmount } from "@/lib/utils";
import {
  TronWalletProvider,
  useTronWallet,
} from "./walletProviders/TronWalletProvider";
import {
  SolanaWalletProvider,
  useSolanaWallet,
} from "./walletProviders/SolanaWalletProvider";
import {
  BscWalletProvider,
  useBscWallet,
} from "./walletProviders/BscWalletProvider";

interface PayWithWalletProps {
  plan: PlanInfo;
  network: NetworkInfo;
  networkId: string;
  onSuccess: () => void;
  onTokenSelect: (token: PaymentToken | "") => void;
}

function PayWithWalletContent({
  plan,
  network,
  networkId,
  onSuccess,
  onTokenSelect,
}: PayWithWalletProps) {
  const { toast } = useToast();

  // Use the appropriate wallet adapter based on networkId
  const tronWallet = networkId === "tron" ? useTronWallet() : null;
  const solanaWallet = networkId === "solana" ? useSolanaWallet() : null;
  const bscWallet = networkId === "bsc" ? useBscWallet() : null;

  const [selectedToken, setSelectedToken] = useState<PaymentToken | "">("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [transactionHash, setTransactionHash] = useState<string | null>(null);

  // Get the active wallet based on network
  const activeWallet =
    networkId === "tron"
      ? tronWallet
      : networkId === "solana"
      ? solanaWallet
      : networkId === "bsc"
      ? bscWallet
      : null;

  // Determine if wallet is connected
  const isConnected = activeWallet?.isConnected || false;

  // Get wallet address
  const address = activeWallet?.address || null;

  const connectWallet = async () => {
    setIsConnecting(true);
    try {
      activeWallet?.connect();
    } catch (error) {
      console.error("Error connecting wallet:", error);
      toast({
        variant: "destructive",
        title: "Connection failed",
        description: "Failed to connect wallet. Please try again.",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    activeWallet?.disconnect();
    // Reset states
    setSelectedToken("");
    onTokenSelect("");
    setTransactionHash(null);
  };

  const payWithWallet = async () => {
    if (!selectedToken) {
      toast({
        variant: "destructive",
        title: "Token required",
        description: "Please select a token to continue",
      });
      return;
    }

    if (!address || !isConnected || !activeWallet) {
      toast({
        variant: "destructive",
        title: "Wallet not connected",
        description: "Please connect your wallet to continue",
      });
      return;
    }

    setIsPaying(true);

    try {
      const amount = calculateTokenAmount(plan, selectedToken);

      // Use the active wallet's sendTransaction method
      const result = await activeWallet.sendTransaction(selectedToken, amount);

      if (result.success && result.txId) {
        setTransactionHash(result.txId);
        setIsConfirmed(true);

        const token = localStorage.getItem("token");
        const res = await fetch("/api/user/update/plan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ level: plan.id }),
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to update plan");
        }

        toast({
          title: "Payment successful",
          description: `Your transaction has been confirmed and your plan has been upgraded to ${plan.name}`,
        });
        setTimeout(onSuccess, 2000);
      } else {
        throw new Error(result.error || "Transaction failed");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Payment failed",
        description:
          error instanceof Error
            ? error.message
            : "Failed to process payment. Please check your wallet balances and try again.",
      });
    } finally {
      setIsPaying(false);
    }
  };

  const viewTransaction = () => {
    if (!transactionHash) return;

    let explorerUrl = "";
    if (networkId === "solana") {
      explorerUrl = `https://explorer.solana.com/tx/${transactionHash}`;
    } else if (networkId === "bsc") {
      explorerUrl = `https://bscscan.com/tx/${transactionHash}`;
    } else if (networkId === "tron") {
      explorerUrl = `https://tronscan.org/#/transaction/${transactionHash}`;
    }

    if (explorerUrl) {
      window.open(explorerUrl, "_blank");
    }
  };

  return (
    <div className="rounded-md border p-4 space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Select Token</label>
        <Select
          value={selectedToken}
          onValueChange={(value) => {
            setSelectedToken(value as PaymentToken);
            onTokenSelect(value as PaymentToken);
          }}
          disabled={!isConnected || isConfirmed}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select token" />
          </SelectTrigger>
          <SelectContent>
            {network.tokens.map((token) => (
              <SelectItem key={token} value={token}>
                {token}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isConnected && address && (
        <div className="text-sm text-muted-foreground">
          Connected wallet: {address.substring(0, 6)}...
          {address.substring(address.length - 4)}
        </div>
      )}

      {isConfirmed ? (
        <div className="space-y-2">
          <div className="flex items-center justify-center p-2 bg-primary/10 rounded-md text-primary">
            <Check className="mr-2 h-4 w-4" />
            Payment confirmed
          </div>
          {transactionHash && (
            <Button
              variant="outline"
              size="sm"
              onClick={viewTransaction}
              className="w-full"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              View Transaction
            </Button>
          )}
        </div>
      ) : isConnected ? (
        <div className="space-y-2">
          <Button
            className="w-full"
            onClick={payWithWallet}
            disabled={!selectedToken || isPaying}
          >
            {isPaying ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Pay with Wallet"
            )}
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={disconnectWallet}
          >
            Disconnect Wallet
          </Button>
        </div>
      ) : (
        <Button
          className="w-full"
          onClick={connectWallet}
          disabled={isConnecting}
        >
          {isConnecting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Connecting...
            </>
          ) : (
            "Connect Wallet"
          )}
        </Button>
      )}
    </div>
  );
}

// Wrap the component with the appropriate wallet provider based on networkId
export function PayWithWallet(props: PayWithWalletProps) {
  const { networkId } = props;

  if (networkId === "tron") {
    return (
      <TronWalletProvider>
        <PayWithWalletContent {...props} />
      </TronWalletProvider>
    );
  } else if (networkId === "solana") {
    return (
      <SolanaWalletProvider>
        <PayWithWalletContent {...props} />
      </SolanaWalletProvider>
    );
  } else if (networkId === "bsc") {
    return (
      <BscWalletProvider>
        <PayWithWalletContent {...props} />
      </BscWalletProvider>
    );
  }

  // Fallback for unsupported networks
  return <PayWithWalletContent {...props} />;
}
