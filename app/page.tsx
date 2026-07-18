import SpendForm from "@/components/SpendForm";

export default function Home() {
  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <header className="mb-10">
          <p className="font-mono-ledger text-xs uppercase tracking-widest text-ink-soft mb-3">
            No login &middot; 60 seconds &middot; free
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-ink leading-tight">
            You&apos;re probably overpaying for AI tools.
          </h1>
          <p className="mt-4 text-lg text-ink-soft">
            List what you pay for Cursor, Copilot, Claude, ChatGPT, and the rest.
            Get an instant, line-by-line audit of what to downgrade, switch, or drop —
            with real numbers, not vibes.
          </p>
        </header>

        <SpendForm />

        <p className="mt-8 text-xs text-ink-soft">
          We don&apos;t ask for your email until after you see your results.
          Every recommendation traces back to a vendor&apos;s published pricing page — see{" "}
          <span className="font-mono-ledger">PRICING_DATA.md</span> in the repo.
        </p>
      </div>
    </main>
  );
}
