import { nanoid } from "nanoid";
import { getDb } from "./db";
import { AuditInput, AuditResult } from "./auditEngine";

export interface StoredAudit {
  id: string;
  createdAt: string;
  teamSize: number;
  useCase: string;
  entries: AuditInput["entries"];
  result: AuditResult;
  summary: string | null;
  email: string | null;
  companyName: string | null;
  role: string | null;
}

export function createAudit(input: AuditInput, result: AuditResult, summary: string): string {
  const db = getDb();
  const id = nanoid(10);
  db.prepare(
    `INSERT INTO audits (id, created_at, team_size, use_case, entries_json, result_json, summary)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, new Date().toISOString(), input.teamSize, input.useCase, JSON.stringify(input.entries), JSON.stringify(result), summary);
  return id;
}

interface AuditRow {
  id: string;
  created_at: string;
  team_size: number;
  use_case: string;
  entries_json: string;
  result_json: string;
  summary: string | null;
  email: string | null;
  company_name: string | null;
  role: string | null;
}

export function getAudit(id: string): StoredAudit | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM audits WHERE id = ?").get(id) as AuditRow | undefined;
  if (!row) return null;
  return {
    id: row.id,
    createdAt: row.created_at,
    teamSize: row.team_size,
    useCase: row.use_case,
    entries: JSON.parse(row.entries_json),
    result: JSON.parse(row.result_json),
    summary: row.summary,
    email: row.email,
    companyName: row.company_name,
    role: row.role,
  };
}

export function attachLeadToAudit(auditId: string, email: string, companyName: string | null, role: string | null) {
  const db = getDb();
  db.prepare("UPDATE audits SET email = ?, company_name = ?, role = ? WHERE id = ?").run(email, companyName, role, auditId);
}

/** Strips anything that identifies the company/person, for the public share URL. */
export function toPublicView(audit: StoredAudit) {
  return {
    id: audit.id,
    createdAt: audit.createdAt,
    teamSize: audit.teamSize,
    useCase: audit.useCase,
    entries: audit.entries.map((e) => ({ toolId: e.toolId, planId: e.planId, seats: e.seats })), // spend numbers live in `result` (per spec: "tools and savings numbers shown")
    result: audit.result,
    summary: audit.summary,
  };
}
