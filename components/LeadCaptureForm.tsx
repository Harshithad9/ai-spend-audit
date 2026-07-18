"use client";

import { useState } from "react";

export default function LeadCaptureForm({ auditId, highSavings }: { auditId: string; highSavings: boolean }) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [website, setWebsite] = useState(""); // honeypot - real users never see or fill this
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auditId, email, companyName, role, website }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Couldn't save that — try again.");
      }
      setStatus("done");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="rounded-lg border border-save bg-save-bg px-4 py-3 text-save">
        Saved. Check your inbox for the full report.
        {highSavings && " Since your savings are significant, we'll reach out about a free consultation."}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-lg border border-line bg-white p-5 space-y-3">
      <p className="font-display font-semibold text-ink">
        {highSavings ? "Get your full report + a free savings consultation" : "Get a copy of this report"}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm sm:col-span-2"
        />
        <input
          type="text"
          placeholder="Company (optional)"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Role (optional)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-md border border-line px-3 py-2 text-sm"
        />
      </div>
      {/* Honeypot field: visually hidden, off-screen, not just display:none (some bots skip that check). */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Leave this field blank
          <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      {errorMsg && <p className="text-sm text-spend">{errorMsg}</p>}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="w-full sm:w-auto rounded-lg bg-ink text-paper font-display font-semibold px-5 py-2.5 hover:opacity-90 disabled:opacity-50"
      >
        {status === "submitting" ? "Saving…" : "Email me the report"}
      </button>
    </form>
  );
}
