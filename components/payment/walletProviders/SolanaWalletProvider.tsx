"use client";

import React, {
  ReactNode,
  createContext,
  useContext,
} from "react";
import {
  useAppKit,
  useAppKitAccount,
  useAppKitProvider,
  useAppKitNetwork,
  useDisconnect,
} from "@reown/appkit/react";
import {
  type Provider as SolProvider,
} from "@reown/appkit-adapter-solana/react";
import { solana } from "@reown/appkit/networks";
import { useToast } from "@/hooks/use-toast";
import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  LAMPORTS_PER_SOL,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getMint,
} from "@solana/spl-token";
import { networks } from "@/lib/utils";
import { PaymentToken } from "@/lib/types";

// Create a context to expose Solana wallet functionality
interface SolanaWalletContextType {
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

const SolanaWalletContext = createContext<SolanaWalletContextType>({
  address: null,
  isConnected: false,
  networkId: "solana",
  connect: () => {},
  disconnect: () => {},
  sendTransaction: async () => ({ success: false, error: "Not implemented" }),
});

async function getTokenDecimals(connection: Connection, mint: PublicKey) {
  const mintInfo = await connection.getAccountInfo(mint);
  
  if (!mintInfo) {
    throw new Error(`Failed to find mint account ${mint.toBase58()}`);
  }
  
  // Check if it's a Token-2022 account based on the owner
  // Both standard SPL tokens and Token-2022 have decimals at the same offset
  const decimals = mintInfo.data[44];
  
  return decimals;
}

export const useSolanaWallet = () => useContext(SolanaWalletContext);

export function SolanaWalletProvider({ children }: { children: ReactNode }) {
  return <SolanaWalletContextProvider>{children}</SolanaWalletContextProvider>;
}

function SolanaWalletContextProvider({ children }: { children: ReactNode }) {
  const { open } = useAppKit();
  const { disconnect } = useDisconnect();
  const { address, isConnected, status } = useAppKitAccount({
    namespace: "solana",
  });
  const { switchNetwork } = useAppKitNetwork();
  //   const { connection } = useAppKitConnection()

  const { walletProvider: solanaProvider } =
    useAppKitProvider<SolProvider>("solana");
  const { toast } = useToast();

  const connection = new Connection(networks.solana.rpcUrl);

  const connect = async () => {
    try {
      switchNetwork(solana);
      open({ view: "Connect", namespace: "solana" });
    } catch (error) {
      console.error("Error connecting Solana wallet:", error);
      toast({
        variant: "destructive",
        title: "Connection failed",
        description: "Failed to connect Solana wallet. Please try again.",
      });
    }
  };

  const sendTransaction = async (
    token: PaymentToken,
    amount: number
  ): Promise<{ success: boolean; txId?: string; error?: string }> => {
    try {
      if (!isConnected || !address || !solanaProvider) {
        return {
          success: false,
          error: "Wallet not connected",
        };
      }

      const senderPubkey = new PublicKey(address);
      const receiverPubkey = new PublicKey(networks.solana.receiverAddress);
      const transaction = new Transaction();

      // Create a Solana transaction
      if (token === "SOL") {
        const lamports = amount * LAMPORTS_PER_SOL; // Convert to lamports
        transaction.add(
          SystemProgram.transfer({
            fromPubkey: senderPubkey,
            toPubkey: receiverPubkey,
            lamports,
          })
        );
      } else {
        const tokenMintAddress = new PublicKey(
          networks.solana.token_addresses[token]
        );
        const decimals = await getTokenDecimals(connection, tokenMintAddress);

        const lamports = amount * 10 ** decimals;

        // Get sender and receiver token accounts
        const senderTokenAccount = getAssociatedTokenAddressSync(
          tokenMintAddress,
          senderPubkey
        );

        const receiverTokenAccount = getAssociatedTokenAddressSync(
          tokenMintAddress,
          receiverPubkey
        );

        // Check if receiver token account exists, if not create it
        const receiverAccountInfo = await connection.getAccountInfo(
          receiverTokenAccount
        );
        if (!receiverAccountInfo) {
          transaction.add(
            createAssociatedTokenAccountInstruction(
              senderPubkey,
              receiverTokenAccount,
              receiverPubkey,
              tokenMintAddress
            )
          );
        }

        transaction.add(
          createTransferInstruction(
            senderTokenAccount,
            receiverTokenAccount,
            senderPubkey,
            lamports
          )
        );
      }

      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = senderPubkey;

      // Sign and send transaction
      const signedTransaction = await solanaProvider.signTransaction(
        transaction
      );
      const signature = await connection.sendRawTransaction(
        signedTransaction.serialize()
      );

      // Wait for confirmation
      const confirmation = await connection.confirmTransaction(
        signature,
        "confirmed"
      );

      if (confirmation.value.err) {
        return {
          success: false,
          error:
            "Transaction failed: " + JSON.stringify(confirmation.value.err),
        };
      }

      return {
        success: true,
        txId: signature,
      };
    } catch (error) {
      console.error("Error sending Solana transaction:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to send transaction",
      };
    }
  };

  return (
    <SolanaWalletContext.Provider
      value={{
        address: address || null,
        isConnected,
        networkId: "solana",
        connect,
        disconnect,
        sendTransaction,
      }}
    >
      {children}
    </SolanaWalletContext.Provider>
  );
}
