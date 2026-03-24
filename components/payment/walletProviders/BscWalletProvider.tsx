"use client";

import React, { ReactNode, createContext, useContext, useEffect } from "react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitProvider,
  useAppKitNetwork,
  useDisconnect,
} from "@reown/appkit/react";
import { type Provider as EtherProvider } from "@reown/appkit-adapter-ethers";
import { bsc } from "@reown/appkit/networks";
import { useToast } from "@/hooks/use-toast";
import { BrowserProvider, ethers } from "ethers";
import { networks } from "@/lib/utils";
import { PaymentToken } from "@/lib/types";

// ERC20 ABI for token transfers
const ERC20_ABI = [
  "function transfer(address to, uint amount) returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
];

// Create a context to expose BSC wallet functionality
interface BscWalletContextType {
  address: string | null;
  isConnected: boolean;
  networkId: string;
  connect: () => void;
  disconnect: () => void;
  sendTransaction: (
    token: PaymentToken,
    amount: number
  ) => Promise<{ success: boolean; txId?: string; error?: string }>;
}

const BscWalletContext = createContext<BscWalletContextType>({
  address: null,
  isConnected: false,
  networkId: "bsc",
  connect: () => {},
  disconnect: () => {},
  sendTransaction: async () => ({ success: false, error: "Not implemented" }),
});

export const useBscWallet = () => useContext(BscWalletContext);

export function BscWalletProvider({ children }: { children: ReactNode }) {
  return <BscWalletContextProvider>{children}</BscWalletContextProvider>;
}

function BscWalletContextProvider({ children }: { children: ReactNode }) {
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const { address, isConnected, status } = useAppKitAccount({
    namespace: "eip155",
  });
  const { switchNetwork } = useAppKitNetwork();
  const { walletProvider } = useAppKitProvider<EtherProvider>("eip155");
  const { toast } = useToast();

  const connect = async () => {
    try {
      switchNetwork(bsc);
      open({ view: "Connect", namespace: "eip155" });
    } catch (error) {
      console.error("Error connecting BSC wallet:", error);
      toast({
        variant: "destructive",
        title: "Connection failed",
        description: "Failed to connect BSC wallet. Please try again.",
      });
    }
  };

  const sendTransaction = async (
    token: PaymentToken,
    amount: number
  ): Promise<{ success: boolean; txId?: string; error?: string }> => {
    try {
      if (!isConnected || !address || !walletProvider) {
        return {
          success: false,
          error: "Wallet not connected",
        };
      }

      const bscProvider = new BrowserProvider(walletProvider);
      const signer = await bscProvider.getSigner();
      const recipient = networks.bsc.receiverAddress;
      let tx;

      if (token === "BNB") {
        // Transfer BNB (native token)
        const bnbInWei = await bscProvider.getBalance(address);
        const bnbBalance = parseFloat(ethers.formatEther(bnbInWei));
        if(bnbBalance < amount)
          throw new Error(`Insufficient BNB balance: ${bnbBalance.toFixed(2)}/${amount.toFixed(2)}BNB. Please check your wallet funds`);
        tx = await signer.sendTransaction({
          to: recipient,
          // value: ethers.parseEther("0.0000001"),
          value: ethers.parseEther(amount.toString()),
        });
      } else {
        // Transfer BEP-20 token
        const tokenAddress = networks.bsc.token_addresses[token];
        const contract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
        const tokenInWei = await contract.balanceOf(address);
        const decimals = await contract.decimals();
        const tokenBalance = parseFloat(ethers.formatUnits(tokenInWei, decimals));
        if(tokenBalance < amount)
          throw new Error(`Insufficient Token balance: ${tokenBalance.toFixed(2)}/${amount.toFixed(2)} ${token}. Please check your wallet funds`);
        const amountInWei = ethers.parseUnits(amount.toString(), decimals);

        tx = await contract.transfer(recipient, amountInWei);
      }

      const txId = tx.hash;
      const txRes = await tx.wait();

      if (txRes.status === 1) {
        return {
          success: true,
          txId,
        };
      } else {
        return {
          success: false,
          error: "Failed to send transaction, please check your wallet balance",
        };
      }
    } catch (error) {
      console.error("Error sending BSC transaction:", error);
      return {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to send transaction",
      };
    }
  };

  return (
    <BscWalletContext.Provider
      value={{
        address: address || null,
        isConnected,
        networkId: "bsc",
        connect,
        disconnect,
        sendTransaction,
      }}
    >
      {children}
    </BscWalletContext.Provider>
  );
}
