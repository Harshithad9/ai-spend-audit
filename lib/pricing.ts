/**
 * Pricing data for every supported tool.
 * Every figure here must trace to a URL + verified date in PRICING_DATA.md at repo root.
 * Do not hand-edit a number here without updating that file too.
 */

export type ToolId =
  | "cursor"
  | "copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export interface PlanOption {
  id: string;
  label: string;
  /** Flat monthly price per seat. Null for pure usage-based (API) plans. */
  pricePerSeat: number | null;
  /** Rough "who this is for" used by the audit engine's fit heuristics. */
  seatCeiling?: number; // plan stops making sense above this many seats-worth of usage per seat
  notes?: string;
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  vendor: string;
  category: "ide_assistant" | "chat_assistant" | "api_direct";
  plans: PlanOption[];
  bestUseCases: UseCase[];
  verifiedDate: string;
}

export const TOOLS: Record<ToolId, ToolDefinition> = {
  cursor: {
    id: "cursor",
    name: "Cursor",
    vendor: "Anysphere",
    category: "ide_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["coding"],
    plans: [
      { id: "hobby", label: "Hobby (Free)", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 20, seatCeiling: 1 },
      { id: "pro_plus", label: "Pro+", pricePerSeat: 60, seatCeiling: 1 },
      { id: "ultra", label: "Ultra", pricePerSeat: 200, seatCeiling: 1 },
      { id: "teams_standard", label: "Teams Standard", pricePerSeat: 40 },
      { id: "teams_premium", label: "Teams Premium", pricePerSeat: 120 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: null, notes: "custom" },
    ],
  },
  copilot: {
    id: "copilot",
    name: "GitHub Copilot",
    vendor: "GitHub (Microsoft)",
    category: "ide_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["coding"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "individual", label: "Pro (Individual)", pricePerSeat: 10, seatCeiling: 1 },
      { id: "pro_plus", label: "Pro+ (Individual)", pricePerSeat: 39, seatCeiling: 1 },
      { id: "business", label: "Business", pricePerSeat: 19 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: 39 },
    ],
  },
  claude: {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    category: "chat_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["writing", "research", "coding", "mixed"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 20, seatCeiling: 1 },
      { id: "max_5x", label: "Max 5x", pricePerSeat: 100, seatCeiling: 1 },
      { id: "max_20x", label: "Max 20x", pricePerSeat: 200, seatCeiling: 1 },
      { id: "team_standard", label: "Team Standard", pricePerSeat: 25 },
      { id: "team_premium", label: "Team Premium", pricePerSeat: 125 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: null, notes: "custom, ~$60/seat reported floor" },
    ],
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    category: "chat_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["writing", "research", "mixed"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "plus", label: "Plus", pricePerSeat: 20, seatCeiling: 1 },
      { id: "pro", label: "Pro", pricePerSeat: 200, seatCeiling: 1 },
      { id: "team", label: "Business (Team)", pricePerSeat: 25 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: null, notes: "custom, ~$60/seat reported floor" },
    ],
  },
  anthropic_api: {
    id: "anthropic_api",
    name: "Anthropic API direct",
    vendor: "Anthropic",
    category: "api_direct",
    verifiedDate: "2026-07-17",
    bestUseCases: ["coding", "data", "research", "mixed"],
    plans: [
      { id: "api_direct", label: "Pay-as-you-go API", pricePerSeat: null, notes: "Sonnet 4.6 $3/$15 per MTok in/out" },
    ],
  },
  openai_api: {
    id: "openai_api",
    name: "OpenAI API direct",
    vendor: "OpenAI",
    category: "api_direct",
    verifiedDate: "2026-07-17",
    bestUseCases: ["coding", "data", "research", "mixed"],
    plans: [
      { id: "api_direct", label: "Pay-as-you-go API", pricePerSeat: null, notes: "GPT-5.4 $2.50/$15 per MTok in/out" },
    ],
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    vendor: "Google",
    category: "chat_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["writing", "research", "data", "mixed"],
    plans: [
      { id: "plus", label: "AI Plus", pricePerSeat: 7.99, seatCeiling: 1 },
      { id: "pro", label: "AI Pro", pricePerSeat: 19.99, seatCeiling: 1 },
      { id: "ultra_5x", label: "AI Ultra (5x)", pricePerSeat: 99.99, seatCeiling: 1 },
      { id: "ultra_20x", label: "AI Ultra (20x)", pricePerSeat: 200, seatCeiling: 1 },
      { id: "api", label: "API", pricePerSeat: null, notes: "Gemini 3.1 Pro $2/$12 per MTok in/out" },
    ],
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    vendor: "Cognition",
    category: "ide_assistant",
    verifiedDate: "2026-07-17",
    bestUseCases: ["coding"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 20, seatCeiling: 1 },
      { id: "max", label: "Max", pricePerSeat: 200, seatCeiling: 1 },
      { id: "teams", label: "Teams", pricePerSeat: 40 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: null, notes: "custom" },
    ],
  },
};

export function getPlan(toolId: ToolId, planId: string): PlanOption | undefined {
  return TOOLS[toolId].plans.find((p) => p.id === planId);
}

/** Cheapest plan on the same vendor that isn't free (free doesn't fit a team already paying). */
export function cheapestPaidPlan(toolId: ToolId): PlanOption {
  const paid = TOOLS[toolId].plans.filter((p) => p.pricePerSeat !== null && p.pricePerSeat > 0);
  return paid.sort((a, b) => (a.pricePerSeat! - b.pricePerSeat!))[0];
}
