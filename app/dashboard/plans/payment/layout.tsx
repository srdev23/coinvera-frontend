import { AppKit } from "@/components/AppKit";
import type React from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppKit>{children}</AppKit>;
}
