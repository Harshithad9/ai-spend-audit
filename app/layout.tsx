import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ledger — find out what you're overpaying for AI tools",
  description: "Free instant audit of your AI tool spend. See what to switch, downgrade, or drop — in under a minute, no login required.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "Ledger — find out what you're overpaying for AI tools",
    description: "Free instant audit of your AI tool spend.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ledger — find out what you're overpaying for AI tools",
    description: "Free instant audit of your AI tool spend.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
