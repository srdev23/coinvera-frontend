"use client";

import { createAppKit } from "@reown/appkit/react";
import { EthersAdapter } from "@reown/appkit-adapter-ethers";
import { SolanaAdapter } from "@reown/appkit-adapter-solana";
import { bsc, bscTestnet, solana, solanaDevnet } from "@reown/appkit/networks";
// import {
//   PhantomWalletAdapter,
//   SolflareWalletAdapter,
// } from "@solana/wallet-adapter-wallets";

const solanaWeb3JsAdapter = new SolanaAdapter({
  // network: solana,
  // wallets: [new PhantomWalletAdapter(), new SolflareWalletAdapter()],
});
// 1. Get projectId at https://cloud.reown.com
const projectId = "17733c9e11ea5e38fd54938eb5d40ea0";

// 2. Create a metadata object
const metadata = {
  name: "CoinVera API",
  description: "Unlock real-time Solana market data with CoinVera.io: multi-DEX token pricing, WebSocket-based wallet & mint trade alerts, single or batch price checks. Sign up for your API key today!",
  url: "https://www.coinvera.io", // origin must match your domain & subdomain
  icons: ["https://static.coinvera.io/favicon.png"],
};

// 3. Create the AppKit instance
createAppKit({
  adapters: [new EthersAdapter(), solanaWeb3JsAdapter],
  metadata,
  networks: [bsc, solana],
  // networks: [bsc, solana, bscTestnet, solanaDevnet],
  projectId,
  features: {
    analytics: true, // Optional - defaults to your Cloud configuration
    email: false,
    socials: []
  },
});

export function AppKit({ children }: { children: React.ReactNode }) {
  return (
    <>
    {children}
    </> //make sure you have configured the <appkit-button> inside
  );
}