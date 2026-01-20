import type { Metadata } from "next";
import "./globals.css";
import "@rainbow-me/rainbowkit/styles.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "ILIF - Identity-Linked Intent Firewall",
  description: "Secure Web3 transactions with intent-based smart accounts and zkSync identity verification",
  keywords: ["Web3", "Blockchain", "Smart Accounts", "ERC-4337", "zkSync", "Identity", "Security"],
  authors: [{ name: "ILIF Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
