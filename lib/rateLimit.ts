import { getDb } from "./db";

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;

/**
 * Fixed-window rate limit keyed by IP. Chosen over a honeypot or hCaptcha for the MVP
 * because it needs zero third-party service, works without JS, and stops the actual
 * threat model here (a script hammering the audit endpoint), documented in README.md
 * "Decisions". Not bot-proof — a determined attacker rotating IPs gets through — but
 * that's a reasonable MVP tradeoff vs. adding a CAPTCHA dependency + UX friction on the
 * exact page whose entire job is frictionless conversion.
 */
export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const db = getDb();
  const now = Date.now();
  const row = db.prepare("SELECT * FROM rate_limit WHERE ip = ?").get(ip) as
    | { ip: string; window_start: string; count: number }
    | undefined;

  if (!row) {
    db.prepare("INSERT INTO rate_limit (ip, window_start, count) VALUES (?, ?, 1)").run(ip, String(now));
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  const windowStart = Number(row.window_start);
  if (now - windowStart > WINDOW_MS) {
    db.prepare("UPDATE rate_limit SET window_start = ?, count = 1 WHERE ip = ?").run(String(now), ip);
    return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - 1 };
  }

  if (row.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }

  db.prepare("UPDATE rate_limit SET count = count + 1 WHERE ip = ?").run(ip);
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - row.count - 1 };
}
