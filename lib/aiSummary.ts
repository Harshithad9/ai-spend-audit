import { AuditResult } from "./auditEngine";
import { UseCase } from "./pricing";

const SYSTEM_PROMPT = `You write a single short paragraph (about 100 words) summarizing an AI-tool-spend audit for the person who just ran it. Full prompt and rationale in PROMPTS.md.`;

function buildUserPrompt(result: AuditResult, teamSize: number, useCase: UseCase): string {
  const lines = result.toolResults.map(
    (r) => `- ${r.toolName}: $${r.currentMonthlySpend}/mo currently, recommended action: ${r.recommendedAction}, savings: $${r.monthlySavings}/mo`
  );
  return `Team size: ${teamSize}. Primary use case: ${useCase}.
Total monthly savings identified: $${result.totalMonthlySavings}. Total annual: $${result.totalAnnualSavings}.

Per-tool breakdown:
${lines.join("\n")}

Write a ~100 word personalized summary paragraph for this team, in plain, direct language a
founder or eng lead would actually read. Lead with the headline number if savings > $0, otherwise
be honest that spend already looks efficient. No bullet points, no markdown, one paragraph only.`;
}

/** Deterministic fallback used when the API is unreachable, unset, or errors — never blocks the results page. */
function templatedSummary(result: AuditResult, teamSize: number, useCase: UseCase): string {
  if (result.isAlreadyOptimal) {
    return `Your team of ${teamSize} is already spending efficiently on AI tools for ${useCase} work. We didn't find meaningful overspend across the tools you listed — the plans and seat counts you're on are a reasonable match for your team size and use case. We'll flag it if that changes as pricing or your usage shifts.`;
  }
  const topLine = [...result.toolResults].sort((a, b) => b.monthlySavings - a.monthlySavings)[0];
  return `Across the ${result.toolResults.length} tool${result.toolResults.length > 1 ? "s" : ""} your team of ${teamSize} pays for, we found $${result.totalMonthlySavings}/mo ($${result.totalAnnualSavings}/yr) in potential savings. The biggest opportunity is on ${topLine.toolName}, where our recommendation is to ${topLine.recommendedAction.replace("_", " ")}. Most of this comes down to plan and seat fit rather than needing to drop tools you actually rely on for ${useCase} work — review the per-tool breakdown below before making changes.`;
}

export async function generateSummary(result: AuditResult, teamSize: number, useCase: UseCase): Promise<{ summary: string; source: "ai" | "fallback" }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { summary: templatedSummary(result, teamSize, useCase), source: "fallback" };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: buildUserPrompt(result, teamSize, useCase) }],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      // 429s, 5xxs, bad key, etc. — fail open to the fallback, never surface an error to the user.
      return { summary: templatedSummary(result, teamSize, useCase), source: "fallback" };
    }

    const data = await response.json();
    const text = (data.content || [])
      .filter((block: { type: string }) => block.type === "text")
      .map((block: { text: string }) => block.text)
      .join(" ")
      .trim();

    if (!text) {
      return { summary: templatedSummary(result, teamSize, useCase), source: "fallback" };
    }
    return { summary: text, source: "ai" };
  } catch {
    // Network error, timeout, abort — same fail-open behavior.
    return { summary: templatedSummary(result, teamSize, useCase), source: "fallback" };
  }
}
