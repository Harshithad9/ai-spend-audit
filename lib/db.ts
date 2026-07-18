import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

// SQLite for zero-config local dev + demo deploys. Swappable: this file is the only
// place that talks to the database, so moving to Postgres/Supabase later means
// rewriting the functions below, not touching any route or page. See ARCHITECTURE.md
// "Decisions" for why SQLite was chosen for the MVP over provisioning a hosted DB.
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "audit.db");

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;
  ensureDataDir();
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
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
