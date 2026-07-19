import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

// SQLite via Node's built-in node:sqlite module (stable in Node 22.5+, no flag needed
// in the 22/23/24 line this project targets). Switched from better-sqlite3 after it
// failed to install on Windows: better-sqlite3 needs to compile a native addon against
// downloaded Node headers, and that download can be blocked by a firewall/proxy - a
// real, common failure mode outside a controlled CI box. node:sqlite ships inside the
// Node binary itself, so there's nothing to compile and nothing to download.
//
// This file is still the only place that talks to the database, so moving to
// Postgres/Supabase later means rewriting the functions below, not touching any route
// or page. See ARCHITECTURE.md "Decisions" for why SQLite was chosen for the MVP over
// provisioning a hosted DB.
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "audit.db");

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

let db: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (db) return db;
  ensureDataDir();
  db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec(`
    CREATE TABLE IF NOT EXISTS audits (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      team_size INTEGER NOT NULL,
      use_case TEXT NOT NULL,
      entries_json TEXT NOT NULL,
      result_json TEXT NOT NULL,
      summary TEXT,
      -- identifying info, stripped from the public/share view, kept for follow-up
      email TEXT,
      company_name TEXT,
      role TEXT
    );

    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      audit_id TEXT NOT NULL,
      email TEXT NOT NULL,
      company_name TEXT,
      role TEXT,
      team_size INTEGER,
      wants_consultation INTEGER DEFAULT 0,
      FOREIGN KEY (audit_id) REFERENCES audits(id)
    );

    CREATE TABLE IF NOT EXISTS rate_limit (
      ip TEXT PRIMARY KEY,
      window_start TEXT NOT NULL,
      count INTEGER NOT NULL
    );
  `);
  return db;
}
