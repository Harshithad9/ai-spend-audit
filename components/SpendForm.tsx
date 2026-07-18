"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TOOLS, ToolId, UseCase } from "@/lib/pricing";

const STORAGE_KEY = "ledger:form-state:v1";

interface RowState {
  toolId: ToolId;
  planId: string;
  monthlySpend: string;
  seats: string;
  enabled: boolean;
}

const TOOL_ORDER: ToolId[] = ["cursor", "copilot", "claude", "chatgpt", "anthropic_api", "openai_api", "gemini", "windsurf"];

function defaultRows(): RowState[] {
  return TOOL_ORDER.map((toolId) => ({
    toolId,
    planId: TOOLS[toolId].plans[1]?.id ?? TOOLS[toolId].plans[0].id,
    monthlySpend: "",
    seats: "1",
    enabled: false,
  }));
}

export default function SpendForm() {
  const router = useRouter();
  const [rows, setRows] = useState<RowState[]>(defaultRows());
  const [teamSize, setTeamSize] = useState("3");
  const [useCase, setUseCase] = useState<UseCase>("coding");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore on mount. localStorage only exists client-side, so this must run in an
  // effect rather than a lazy useState initializer (which would break server rendering).
  // This is the standard exception to "don't setState in an effect" - hydrating from an
  // external store on first mount, not synchronizing derived state.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
        if (saved.rows) setRows(saved.rows);
        if (saved.teamSize) setTeamSize(saved.teamSize);
        if (saved.useCase) setUseCase(saved.useCase);
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ rows, teamSize, useCase }));
  }, [rows, teamSize, useCase, hydrated]);

  function updateRow(idx: number, patch: Partial<RowState>) {
    setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const active = rows.filter((r) => r.enabled);
    if (active.length === 0) {
      setError("Add at least one tool you're currently paying for.");
      return;
    }
    for (const r of active) {
      if (!r.monthlySpend || Number(r.monthlySpend) < 0) {
        setError(`Enter a monthly spend for ${TOOLS[r.toolId].name}.`);
        return;
      }
      if (!r.seats || Number(r.seats) < 1) {
        setError(`Enter at least 1 seat for ${TOOLS[r.toolId].name}.`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamSize: Number(teamSize),
          useCase,
          entries: active.map((r) => ({
            toolId: r.toolId,
            planId: r.planId,
            monthlySpend: Number(r.monthlySpend),
            seats: Number(r.seats),
          })),
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "Something went wrong running your audit.");
      }
      const data = await res.json();
      router.push(`/audit/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-ink-soft">Team size</span>
          <input
            type="number"
            min={1}
            value={teamSize}
            onChange={(e) => setTeamSize(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 font-mono-ledger text-ink focus-visible:outline-2"
            required
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-ink-soft">Primary use case</span>
          <select
            value={useCase}
            onChange={(e) => setUseCase(e.target.value as UseCase)}
            className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-ink focus-visible:outline-2"
          >
            <option value="coding">Coding</option>
            <option value="writing">Writing</option>
            <option value="data">Data</option>
            <option value="research">Research</option>
            <option value="mixed">Mixed</option>
          </select>
        </label>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-ink-soft mb-1">
          Check off what you pay for, then fill in plan, spend, and seats.
        </legend>
        <div className="rounded-lg border border-line divide-y divide-line bg-white overflow-hidden">
          {rows.map((row, idx) => {
            const tool = TOOLS[row.toolId];
            return (
              <div key={row.toolId} className={`p-4 transition-colors ${row.enabled ? "" : "opacity-60"}`}>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id={`enable-${row.toolId}`}
                    checked={row.enabled}
                    onChange={(e) => updateRow(idx, { enabled: e.target.checked })}
                    className="h-4 w-4 accent-ink"
                  />
                  <label htmlFor={`enable-${row.toolId}`} className="font-display font-semibold text-ink">
                    {tool.name}
                  </label>
                  <span className="text-xs text-ink-soft">{tool.vendor}</span>
                </div>

                {row.enabled && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3 pl-7">
                    <label className="block">
                      <span className="text-xs text-ink-soft">Plan</span>
                      <select
                        value={row.planId}
                        onChange={(e) => updateRow(idx, { planId: e.target.value })}
                        className="mt-1 w-full rounded-md border border-line px-2 py-1.5 text-sm"
                      >
                        {tool.plans.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-xs text-ink-soft">Monthly spend ($, total)</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={row.monthlySpend}
                        onChange={(e) => updateRow(idx, { monthlySpend: e.target.value })}
                        className="mt-1 w-full rounded-md border border-line px-2 py-1.5 text-sm font-mono-ledger"
                        placeholder="0.00"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs text-ink-soft">Seats</span>
                      <input
                        type="number"
                        min={1}
                        value={row.seats}
                        onChange={(e) => updateRow(idx, { seats: e.target.value })}
                        className="mt-1 w-full rounded-md border border-line px-2 py-1.5 text-sm font-mono-ledger"
                      />
                    </label>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-sm text-spend bg-spend-bg rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto rounded-lg bg-ink text-paper font-display font-semibold px-6 py-3 hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {submitting ? "Running your audit…" : "Run my audit"}
      </button>
    </form>
  );
}
