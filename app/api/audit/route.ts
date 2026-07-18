import { NextRequest, NextResponse } from "next/server";
import { runAudit, AuditInput, SpendEntry } from "@/lib/auditEngine";
import { generateSummary } from "@/lib/aiSummary";
import { createAudit } from "@/lib/store";
import { checkRateLimit } from "@/lib/rateLimit";
import { TOOLS } from "@/lib/pricing";

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function validateEntries(entries: unknown): entries is SpendEntry[] {
  if (!Array.isArray(entries) || entries.length === 0) return false;
  return entries.every((e) => {
    if (typeof e !== "object" || e === null) return false;
    const entry = e as Record<string, unknown>;
    if (typeof entry.toolId !== "string" || !(entry.toolId in TOOLS)) return false;
    if (typeof entry.planId !== "string") return false;
    if (typeof entry.monthlySpend !== "number" || entry.monthlySpend < 0) return false;
    if (typeof entry.seats !== "number" || entry.seats < 1) return false;
    return true;
  });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const { allowed } = checkRateLimit(ip);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { entries, teamSize, useCase } = (body ?? {}) as Record<string, unknown>;

  if (!validateEntries(entries)) {
    return NextResponse.json({ error: "Invalid or missing spend entries." }, { status: 400 });
  }
  if (typeof teamSize !== "number" || teamSize < 1) {
    return NextResponse.json({ error: "teamSize must be a positive number." }, { status: 400 });
  }
  const validUseCases = ["coding", "writing", "data", "research", "mixed"];
  if (typeof useCase !== "string" || !validUseCases.includes(useCase)) {
    return NextResponse.json({ error: "Invalid useCase." }, { status: 400 });
  }

  const input: AuditInput = { entries, teamSize, useCase: useCase as AuditInput["useCase"] };
  const result = runAudit(input);
  const { summary } = await generateSummary(result, teamSize, input.useCase);
  const id = createAudit(input, result, summary);

  return NextResponse.json({ id, result, summary });
}
