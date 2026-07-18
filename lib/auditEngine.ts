import { TOOLS, ToolId, UseCase, cheapestPaidPlan, getPlan } from "./pricing";

export interface SpendEntry {
  toolId: ToolId;
  planId: string;
  monthlySpend: number; // what the user says they actually pay, total (not per seat)
  seats: number;
}

export interface AuditInput {
  entries: SpendEntry[];
  teamSize: number;
  useCase: UseCase;
}

export type RecommendedAction =
  | "keep"
  | "downsize_seats"
  | "downgrade_plan"
  | "switch_tool"
  | "drop_redundant"
  | "credits_note";

export interface ToolAuditResult {
  toolId: ToolId;
  toolName: string;
  currentMonthlySpend: number;
  recommendedAction: RecommendedAction;
  monthlySavings: number; // guaranteed/quantified savings only. Speculative savings (credits) are 0 here.
  reason: string;
  recommendedPlanLabel?: string;
}

export interface AuditResult {
  toolResults: ToolAuditResult[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  isAlreadyOptimal: boolean;
}

// --- Thresholds (documented here so they're auditable, not buried magic numbers) ---
const TEAM_PLAN_MAX_SEATS_TO_FLAG = 2; // "Team plan for 2 users is overkill" per spec's own example
const ALT_TOOL_MIN_SAVINGS_PCT = 0.3; // only recommend switching vendors if it saves 30%+ (switching cost is real)
const API_CREDITS_NOTE_THRESHOLD = 300; // $/mo API spend where startup credit programs become worth the paperwork
const ALREADY_OPTIMAL_THRESHOLD = 100; // total $/mo savings below this = "you're spending well"

const CHAT_ASSISTANTS: ToolId[] = ["claude", "chatgpt", "gemini"];
const IDE_ASSISTANTS: ToolId[] = ["cursor", "copilot", "windsurf"];

function planTierIndex(toolId: ToolId, planId: string): number {
  return TOOLS[toolId].plans.findIndex((p) => p.id === planId);
}

/**
 * Finds the cheapest same-vendor plan whose seat model still fits the user's team size,
 * without stepping below the plan family the user is currently in (free plans are excluded
 * since a team already paying money has presumably outgrown free-tier limits).
 */
function cheaperSameVendorFit(toolId: ToolId, currentPlanId: string): { plan: ReturnType<typeof getPlan>; } | null {
  const current = getPlan(toolId, currentPlanId);
  if (!current || current.pricePerSeat === null) return null;
  const currentIdx = planTierIndex(toolId, currentPlanId);

  // Only consider stepping DOWN in tier (lower index among paid plans), same seat model (individual vs team).
  const isTeamPlan = /team|business|teams|enterprise/i.test(current.id) || /team|business|teams|enterprise/i.test(current.label);
  const candidates = TOOLS[toolId].plans.filter((p, idx) => {
    if (p.pricePerSeat === null || p.pricePerSeat === 0) return false;
    if (idx >= currentIdx) return false;
    const pIsTeam = /team|business|teams|enterprise/i.test(p.id) || /team|business|teams|enterprise/i.test(p.label);
    return pIsTeam === isTeamPlan; // don't cross individual/team seat models here — that's handled separately
  });
  if (candidates.length === 0) return null;
  // cheapest of the valid lower tiers
  const best = candidates.sort((a, b) => a.pricePerSeat! - b.pricePerSeat!)[0];
  return { plan: best };
}

function auditEntry(entry: SpendEntry, teamSize: number, useCase: UseCase): ToolAuditResult {
  const tool = TOOLS[entry.toolId];
  const plan = getPlan(entry.toolId, entry.planId);
  const base: Omit<ToolAuditResult, "recommendedAction" | "monthlySavings" | "reason"> = {
    toolId: entry.toolId,
    toolName: tool.name,
    currentMonthlySpend: entry.monthlySpend,
  };

  if (!plan) {
    return { ...base, recommendedAction: "keep", monthlySavings: 0, reason: "Unrecognized plan; no recommendation made." };
  }

  // RULE 1: paying for more seats than the declared team size (unused seats).
  if (entry.seats > teamSize && plan.pricePerSeat) {
    const idleSeats = entry.seats - teamSize;
    const savings = round2(idleSeats * plan.pricePerSeat);
    if (savings > 0) {
      return {
        ...base,
        recommendedAction: "downsize_seats",
        monthlySavings: savings,
        reason: `You're paying for ${entry.seats} seats but report a team of ${teamSize}. Dropping ${idleSeats} unused seat${idleSeats > 1 ? "s" : ""} on the ${plan.label} plan saves $${plan.pricePerSeat}/seat/mo without losing capability anyone is using.`,
        recommendedPlanLabel: `${plan.label} (${teamSize} seats)`,
      };
    }
  }

  // RULE 2: Team/Business-tier plan bought for a tiny number of seats ("Team for 2 users is overkill").
  const isTeamTier = /team|business|teams/i.test(plan.id) && !/enterprise/i.test(plan.id);
  if (isTeamTier && entry.seats <= TEAM_PLAN_MAX_SEATS_TO_FLAG) {
    const individualPlans = tool.plans.filter(
      (p) => p.pricePerSeat !== null && p.pricePerSeat > 0 && !/team|business|teams|enterprise/i.test(p.id)
    );
    if (individualPlans.length > 0) {
      const cheapestIndividual = individualPlans.sort((a, b) => a.pricePerSeat! - b.pricePerSeat!)[0];
      const savingsPerSeat = plan.pricePerSeat! - cheapestIndividual.pricePerSeat!;
      if (savingsPerSeat > 0) {
        const savings = round2(savingsPerSeat * entry.seats);
        return {
          ...base,
          recommendedAction: "downgrade_plan",
          monthlySavings: savings,
          reason: `${plan.label} is a per-seat team tier built for centralized billing and admin controls across many users. At ${entry.seats} seat${entry.seats > 1 ? "s" : ""}, those controls aren't buying you anything — the individual ${cheapestIndividual.label} plan has the same model access for $${cheapestIndividual.pricePerSeat}/seat/mo instead of $${plan.pricePerSeat}/seat/mo.`,
          recommendedPlanLabel: cheapestIndividual.label,
        };
      }
    }
  }

  // RULE 3: cheaper same-vendor tier that still fits (e.g. paying for Ultra/Max/Pro+ with light, single-use-case usage).
  const cheaperFit = cheaperSameVendorFit(entry.toolId, entry.planId);
  if (cheaperFit && cheaperFit.plan && useCase !== "mixed" && teamSize <= 5) {
    const savings = round2((plan.pricePerSeat! - cheaperFit.plan.pricePerSeat!) * entry.seats);
    if (savings > 0) {
      return {
        ...base,
        recommendedAction: "downgrade_plan",
        monthlySavings: savings,
        reason: `${plan.label} is priced for heavy, multi-workload usage. With a single declared use case (${useCase}) and a team of ${teamSize}, ${cheaperFit.plan.label} covers typical usage at $${cheaperFit.plan.pricePerSeat}/seat/mo vs $${plan.pricePerSeat}/seat/mo — verify against your actual usage/rate-limit history before downgrading, since heavy individual users can still outgrow it.`,
        recommendedPlanLabel: cheaperFit.plan.label,
      };
    }
  }

  // RULE 4: substantially cheaper alternative tool, same category, for the declared use case.
  const sameCategoryAlternatives = tool.category === "ide_assistant" ? IDE_ASSISTANTS : tool.category === "chat_assistant" ? CHAT_ASSISTANTS : [];
  if (sameCategoryAlternatives.length > 0) {
    const effectivePerSeat = entry.monthlySpend / Math.max(entry.seats, 1);
    let bestAlt: { toolId: ToolId; perSeat: number } | null = null;
    for (const altId of sameCategoryAlternatives) {
      if (altId === entry.toolId) continue;
      const altTool = TOOLS[altId];
      if (!altTool.bestUseCases.includes(useCase) && useCase !== "mixed") continue;
      const altCheapest = cheapestPaidPlan(altId);
      if (!altCheapest || altCheapest.pricePerSeat === null) continue;
      if (!bestAlt || altCheapest.pricePerSeat < bestAlt.perSeat) {
        bestAlt = { toolId: altId, perSeat: altCheapest.pricePerSeat };
      }
    }
    if (bestAlt && effectivePerSeat > 0) {
      const pctCheaper = (effectivePerSeat - bestAlt.perSeat) / effectivePerSeat;
      if (pctCheaper >= ALT_TOOL_MIN_SAVINGS_PCT) {
        const savings = round2((effectivePerSeat - bestAlt.perSeat) * entry.seats);
        return {
          ...base,
          recommendedAction: "switch_tool",
          monthlySavings: savings,
          reason: `For a "${useCase}" use case, ${TOOLS[bestAlt.toolId].name}'s entry paid plan ($${bestAlt.perSeat}/seat/mo) covers the same core capability for ~${Math.round(pctCheaper * 100)}% less than your current $${round2(effectivePerSeat)}/seat/mo on ${tool.name}. Worth a 2-week side-by-side trial before switching a whole team.`,
          recommendedPlanLabel: `${TOOLS[bestAlt.toolId].name} (entry paid plan)`,
        };
      }
    }
  }

  // RULE 5: API-direct spend high enough that startup credit programs are worth applying for.
  // Informational only — not counted as guaranteed savings since approval isn't guaranteed.
  if (tool.category === "api_direct" && entry.monthlySpend >= API_CREDITS_NOTE_THRESHOLD) {
    return {
      ...base,
      recommendedAction: "credits_note",
      monthlySavings: 0,
      reason: `At $${entry.monthlySpend}/mo in direct API spend, it's worth applying to ${tool.vendor}'s startup credit program (and/or a cloud marketplace credit like AWS/GCP/Azure activate credits) before assuming this is retail-only. Not counted in savings above since approval isn't guaranteed, but commonly worth $1k–$25k in credits for qualifying early-stage teams.`,
    };
  }

  return {
    ...base,
    recommendedAction: "keep",
    monthlySavings: 0,
    reason: `${plan.label} at ${entry.seats} seat${entry.seats > 1 ? "s" : ""} is a reasonable fit for a team of ${teamSize} doing ${useCase} work. No changes recommended.`,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function runAudit(input: AuditInput): AuditResult {
  const { entries, teamSize, useCase } = input;

  // Redundancy pass: if 2+ entries share a category (chat assistants, or IDE assistants) and
  // use case isn't "mixed", the more expensive one is flagged as fully droppable —
  // this takes priority over per-entry tier/seat optimization for that entry.
  const results: ToolAuditResult[] = [];
  const handled = new Set<ToolId>();

  for (const category of [CHAT_ASSISTANTS, IDE_ASSISTANTS]) {
    const present = entries.filter((e) => category.includes(e.toolId));
    if (present.length >= 2 && useCase !== "mixed") {
      const sorted = [...present].sort((a, b) => b.monthlySpend - a.monthlySpend);
      const toDrop = sorted[0]; // most expensive of the overlapping tools
      const toKeep = sorted.slice(1);
      results.push({
        toolId: toDrop.toolId,
        toolName: TOOLS[toDrop.toolId].name,
        currentMonthlySpend: toDrop.monthlySpend,
        recommendedAction: "drop_redundant",
        monthlySavings: round2(toDrop.monthlySpend),
        reason: `You're paying for ${TOOLS[toDrop.toolId].name} and ${toKeep.map((t) => TOOLS[t.toolId].name).join(", ")} — tools in the same category, for a single declared use case (${useCase}). Overlap like this is the single most common source of AI overspend we see. Consolidate onto the cheaper tool and drop this one.`,
      });
      handled.add(toDrop.toolId);
    }
  }

  for (const entry of entries) {
    if (handled.has(entry.toolId)) continue;
    results.push(auditEntry(entry, teamSize, useCase));
  }

  const totalMonthlySavings = round2(results.reduce((sum, r) => sum + r.monthlySavings, 0));
  const totalAnnualSavings = round2(totalMonthlySavings * 12);

  return {
    toolResults: results,
    totalMonthlySavings,
    totalAnnualSavings,
    isAlreadyOptimal: totalMonthlySavings < ALREADY_OPTIMAL_THRESHOLD,
  };
}
