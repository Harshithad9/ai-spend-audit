import { ImageResponse } from "next/og";
import { getAudit } from "@/lib/store";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function money(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export default async function Image({ params }: { params: { id: string } }) {
  const audit = getAudit(params.id);

  const headline = audit
    ? audit.result.isAlreadyOptimal
      ? "Already spending well on AI tools"
      : `${money(audit.result.totalMonthlySavings)}/mo in AI tool savings found`
    : "Ledger — AI Spend Audit";

  const sub = audit
    ? `${audit.entries.length} tool${audit.entries.length > 1 ? "s" : ""} audited · ${audit.teamSize}-person team`
    : "Free instant AI spend audit";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#FAFAF7",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 28, color: "#5B6472", letterSpacing: 2, textTransform: "uppercase", display: "flex" }}>
          Ledger &middot; AI Spend Audit
        </div>
        <div style={{ fontSize: 64, color: "#0B7A50", fontWeight: 700, marginTop: 24, display: "flex" }}>
          {headline}
        </div>
        <div style={{ fontSize: 32, color: "#1B2430", marginTop: 24, display: "flex" }}>{sub}</div>
      </div>
    ),
    { ...size }
  );
}
