import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAudit } from "@/lib/store";
import { TOOLS } from "@/lib/pricing";
import LeadCaptureForm from "@/components/LeadCaptureForm";
import ShareLink from "@/components/ShareLink";

export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<string, string> = {
  keep: "Keep as is",
  downsize_seats: "Drop unused seats",
  downgrade_plan: "Downgrade plan",
  switch_tool: "Switch tools",
  drop_redundant: "Drop — redundant",
  credits_note: "Apply for credits",
};

function money(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const audit = getAudit(id);
  if (!audit) return { title: "Audit not found" };

  const title = audit.result.isAlreadyOptimal
    ? "My AI spend is already optimized — Ledger audit"
    : `I found ${money(audit.result.totalMonthlySavings)}/mo in AI tool savings — Ledger audit`;
  const description = `Audit of ${audit.entries.length} AI tool${audit.entries.length > 1 ? "s" : ""} for a team of ${audit.teamSize}. See the full breakdown.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AuditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = getAudit(id);
  if (!audit) notFound();

  const { result } = audit;
  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/audit/${audit.id}`;
  const highSavings = result.totalMonthlySavings > 500;

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-2xl px-6 py-16">
        <p className="font-mono-ledger text-xs uppercase tracking-widest text-ink-soft mb-3">
          Ledger audit &middot; {audit.teamSize}-person team &middot; {audit.useCase}
        </p>

        {/* Hero: total savings, big and clear */}
        {result.isAlreadyOptimal ? (
          <div className="rounded-lg border border-save bg-save-bg p-6 mb-8">
            <p className="font-display text-2xl font-semibold text-save">You&apos;re spending well.</p>
            <p className="mt-1 text-ink-soft">
              We checked {audit.entries.length} tool{audit.entries.length > 1 ? "s" : ""} against plan fit, seat count, and
              cheaper alternatives — nothing meaningful to change right now.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-line bg-white p-6 mb-8">
            <p className="text-sm text-ink-soft">Potential savings</p>
            <p className="font-display font-mono-ledger text-5xl font-semibold text-save mt-1">
              {money(result.totalMonthlySavings)}
              <span className="text-xl text-ink-soft font-sans">/mo</span>
            </p>
            <p className="font-mono-ledger text-lg text-ink-soft mt-1">{money(result.totalAnnualSavings)}/yr</p>
          </div>
        )}

        {/* AI-generated personalized summary */}
        {audit.summary && (
          <p className="text-ink-soft italic border-l-2 border-line pl-4 mb-8">{audit.summary}</p>
        )}

        {/* Per-tool breakdown */}
        <div className="rounded-lg border border-line bg-white overflow-hidden mb-8">
          {result.toolResults.map((r) => {
            const isSave = r.monthlySavings > 0;
            return (
              <div key={r.toolId} className={`p-4 border-l-4 ${isSave ? "border-l-save" : "border-l-line"} border-b border-b-line last:border-b-0 flex flex-wrap items-center justify-between gap-2`}>
                <div>
                  <p className="font-display font-semibold text-ink">{TOOLS[r.toolId].name}</p>
                  <p className="text-sm text-ink-soft mt-0.5 max-w-md">{r.reason}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-ink-soft">{ACTION_LABEL[r.recommendedAction]}</p>
                  <p className="font-mono-ledger text-spend text-sm">was {money(r.currentMonthlySpend)}/mo</p>
                  {isSave && <p className="font-mono-ledger text-save font-semibold">save {money(r.monthlySavings)}/mo</p>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 mb-8">
          <ShareLink url={shareUrl} />
        </div>

        <LeadCaptureForm auditId={audit.id} highSavings={highSavings} />

        <p className="mt-8 text-xs text-ink-soft">
          Every price above traces to a vendor pricing page verified during this build — see{" "}
          <span className="font-mono-ledger">PRICING_DATA.md</span>. Recommendations are a starting point, not
          financial advice.
        </p>
      </div>
    </main>
  );
}
