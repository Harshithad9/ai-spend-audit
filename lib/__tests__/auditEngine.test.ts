import { describe, it, expect } from "vitest";
import { runAudit } from "../auditEngine";

describe("runAudit - seat right-sizing", () => {
  it("flags idle seats when paid seats exceed declared team size", () => {
    const result = runAudit({
      teamSize: 3,
      useCase: "coding",
      entries: [{ toolId: "copilot", planId: "business", monthlySpend: 19 * 5, seats: 5 }],
    });
    const r = result.toolResults.find((x) => x.toolId === "copilot")!;
    expect(r.recommendedAction).toBe("downsize_seats");
    // 2 idle seats * $19/seat = $38
    expect(r.monthlySavings).toBe(38);
  });
});

describe("runAudit - team plan for tiny teams", () => {
  it("recommends downgrading a Team-tier plan bought for 2 seats to an individual plan", () => {
    const result = runAudit({
      teamSize: 2,
      useCase: "coding",
      entries: [{ toolId: "cursor", planId: "teams_standard", monthlySpend: 40 * 2, seats: 2 }],
    });
    const r = result.toolResults.find((x) => x.toolId === "cursor")!;
    expect(r.recommendedAction).toBe("downgrade_plan");
    expect(r.recommendedPlanLabel).toBe("Pro");
    // (40 - 20) * 2 seats = $40
    expect(r.monthlySavings).toBe(40);
  });
});

describe("runAudit - cheaper same-vendor tier fit", () => {
  it("recommends stepping down from a top tier when usage is light and single-purpose", () => {
    const result = runAudit({
      teamSize: 1,
      useCase: "research",
      entries: [{ toolId: "claude", planId: "max_20x", monthlySpend: 200, seats: 1 }],
    });
    const r = result.toolResults.find((x) => x.toolId === "claude")!;
    expect(r.recommendedAction).toBe("downgrade_plan");
    expect(r.monthlySavings).toBeGreaterThan(0);
  });
});

describe("runAudit - substantially cheaper alternative tool", () => {
  it("recommends switching tools when a same-category competitor is 30%+ cheaper for the use case", () => {
    const result = runAudit({
      teamSize: 1,
      useCase: "coding",
      entries: [{ toolId: "cursor", planId: "pro", monthlySpend: 20, seats: 1 }],
    });
    const r = result.toolResults.find((x) => x.toolId === "cursor")!;
    expect(r.recommendedAction).toBe("switch_tool");
    expect(r.recommendedPlanLabel).toContain("GitHub Copilot");
    expect(r.monthlySavings).toBe(10);
  });
});

describe("runAudit - redundant tools in the same category", () => {
  it("flags the more expensive of two overlapping chat assistants as fully droppable", () => {
    const result = runAudit({
      teamSize: 4,
      useCase: "writing",
      entries: [
        { toolId: "claude", planId: "team_standard", monthlySpend: 25 * 4, seats: 4 },
        { toolId: "chatgpt", planId: "team", monthlySpend: 25 * 4, seats: 4 },
        { toolId: "gemini", planId: "pro", monthlySpend: 19.99, seats: 1 },
      ],
    });
    const dropped = result.toolResults.filter((r) => r.recommendedAction === "drop_redundant");
    expect(dropped.length).toBe(1);
    expect(dropped[0].monthlySavings).toBe(dropped[0].currentMonthlySpend);
  });
});

describe("runAudit - API credit program note", () => {
  it("surfaces a credits note for high API spend without counting it as guaranteed savings", () => {
    const result = runAudit({
      teamSize: 3,
      useCase: "data",
      entries: [{ toolId: "anthropic_api", planId: "api_direct", monthlySpend: 500, seats: 1 }],
    });
    const r = result.toolResults.find((x) => x.toolId === "anthropic_api")!;
    expect(r.recommendedAction).toBe("credits_note");
    expect(r.monthlySavings).toBe(0); // speculative, not guaranteed — must not inflate the headline number
  });
});

describe("runAudit - already-optimal spend", () => {
  it("does not manufacture savings for a well-fit, low-spend setup", () => {
    const result = runAudit({
      teamSize: 10,
      useCase: "mixed",
      entries: [{ toolId: "copilot", planId: "business", monthlySpend: 19 * 10, seats: 10 }],
    });
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.isAlreadyOptimal).toBe(true);
  });
});

describe("runAudit - totals", () => {
  it("sums monthly savings across tools and multiplies by 12 for the annual figure", () => {
    const result = runAudit({
      teamSize: 2,
      useCase: "coding",
      entries: [
        { toolId: "cursor", planId: "teams_standard", monthlySpend: 80, seats: 2 },
        { toolId: "copilot", planId: "business", monthlySpend: 19 * 5, seats: 5 },
      ],
    });
    const expectedMonthly = result.toolResults.reduce((s, r) => s + r.monthlySavings, 0);
    expect(result.totalMonthlySavings).toBeCloseTo(expectedMonthly, 2);
    expect(result.totalAnnualSavings).toBeCloseTo(expectedMonthly * 12, 2);
  });
});
