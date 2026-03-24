import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/components/AuthProvider";
import LiveChatWidget from "@/components/livechat"
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CoinVera API – Real-Time Solana Token Prices & Trade Monitoring",
  description:
    "Unlock real-time Solana market data with CoinVera.io: multi-DEX token pricing, WebSocket-based wallet & mint trade alerts, single or batch price checks. Sign up for your API key today!",
  keywords:
    [
      "API management",
      "Pricing plans",
      "Analytics",
      "Modern",
      "Coinvera",
    ],
  icons: "/logo.png",
  creator: "senior dev",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <LiveChatWidget />
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
