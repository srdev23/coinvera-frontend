"use client";

import React, {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  WalletProvider as TWalletProvider,
  useWallet,
} from "@tronweb3/tronwallet-adapter-react-hooks";
import {
  WalletModalProvider,
  useWalletModal,
} from "@tronweb3/tronwallet-adapter-react-ui";
import "@tronweb3/tronwallet-adapter-react-ui/style.css";
import {
  WalletDisconnectedError,
  WalletNotFoundError,
  WalletSignTransactionError,
} from "@tronweb3/tronwallet-abstract-adapter";
import { useToast } from "@/hooks/use-toast";
import { networks } from "@/lib/utils";
import { PaymentToken } from "@/lib/types";

// Create a context to expose Tron wallet functionality
interface TronWalletContextType {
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

const TronWalletContext = createContext<TronWalletContextType>({
  address: null,
  isConnected: false,
  networkId: "tron",
  connect: () => {},
  disconnect: () => {},
  sendTransaction: async () => ({ success: false, error: "Not implemented" }),
});

export const useTronWallet = () => useContext(TronWalletContext);

export function TronWalletProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();

  function onError(e: Error) {
    if (e instanceof WalletNotFoundError) {
      toast({
        variant: "destructive",
        title: "Wallet not found",
        description: e.message,
      });
    } else if (e instanceof WalletDisconnectedError) {
      toast({
        variant: "destructive",
        title: "Wallet disconnected",
        description: e.message,
      });
    } else if (e instanceof WalletSignTransactionError) {
      toast({
        variant: "destructive",
        title: "Wallet sign transaction error",
        description: e.message,
      });
    } else {
      toast({
        variant: "destructive",
        title: "Wallet error",
        description: e.message,
      });
    }
  }

  return (
    <TWalletProvider onError={onError}>
      <WalletModalProvider>
        <TronWalletContextProvider>
          {/* <WalletActionButton/> */}
          {/* <WalletSelectModal /> */}
          {/* <WalletConnectButton /> */}
          {/* <WalletSelectButton/> */}
          {children}
        </TronWalletContextProvider>
      </WalletModalProvider>
    </TWalletProvider>
  );
}

function TronWalletContextProvider({ children }: { children: ReactNode }) {
  const {
    address,
    connected,
    wallet,
    disconnect,
    signTransaction,
    wallets,
    select: selectTron,
    connect: connectTron,
  } = useWallet();
  const { setVisible } = useWalletModal();
  const { toast } = useToast();
  const [tronWeb, setTronWeb] = useState<any>(null);
  useEffect(() => {
    // Check if TronWeb is available in the window object
    //@ts-ignore
    if (typeof window !== "undefined" && window.tronWeb) {
      //@ts-ignore
      setTronWeb(window.tronWeb);
    }
  }, [connected]);

  const connect = () => {
    if (!wallet?.adapter) setVisible(true);
    else connectTron();
  };

  const sendTransaction = async (
    token: PaymentToken,
    amount: number
  ): Promise<{ success: boolean; txId?: string; error?: string }> => {
    try {
      if (!connected || !tronWeb) {
        return {
          success: false,
          error: "Wallet not connected or TronWeb not available",
        };
      }

      let tx;
      let broastTx;
      const receiverAddress = networks.tron.receiverAddress;
      if (token === "TRX") {
        // Send TRX (native token)
        tx = await tronWeb.transactionBuilder.sendTrx(
          receiverAddress,
          // 1000,
          amount * 1000000, // Convert to SUN (smallest unit)
          address
        );
      } else {
        // Send TRC20 token
        const trc20ContractAddress = networks.tron.token_addresses[token];
        if (!trc20ContractAddress) {
          return {
            success: false,
            error: `Unsupported token: ${token}`,
          };
        }

        const functionSelector = "transfer(address,uint256)";
        const parameter = [
          { type: "address", value: receiverAddress },
          { type: "uint256", value: amount * 1000000 }, // Assuming 6 decimals for USDT/USDC
        ];

        tronWeb.setAddress(address);
        const options = {
          feeLimit: 100000000,
        };

        const result = await tronWeb.transactionBuilder.triggerSmartContract(
          trc20ContractAddress,
          functionSelector,
          options,
          parameter
        );

        tx = result.transaction;
      }

      const signedTx = await signTransaction(tx);
      broastTx = await tronWeb.trx.sendRawTransaction(signedTx);

      if (broastTx.result) {
        return {
          success: true,
          txId: broastTx.txid,
        };
      } else {
        return {
          success: false,
          error: "Transaction failed",
        };
      }
    } catch (error) {
      console.error("Error sending TRON transaction:", error);
      if (error instanceof WalletSignTransactionError)
        return {
          success: false,
          error: "Signing wallet transaction failed",
        };
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to send transaction",
      };
    }
  };

  return (
    <TronWalletContext.Provider
      value={{
        address,
        isConnected: connected,
        networkId: "tron",
        connect,
        disconnect,
        sendTransaction,
      }}
    >
      {children}
    </TronWalletContext.Provider>
  );
}
