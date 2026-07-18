"use client";

import { useState } from "react";

export default function ShareLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API can fail in some contexts (e.g. non-https) — fall back silently, URL is still visible
    }
  }

  return (
    <button
      onClick={copy}
      className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:bg-paper transition-colors"
    >
      {copied ? "Link copied" : "Copy shareable link"}
    </button>
  );
}
