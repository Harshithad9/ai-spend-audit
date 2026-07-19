# Architecture

## System diagram

```mermaid
flowchart TD
    A[Cold visitor lands from tweet/HN] --> B["/ (SpendForm)"]
    B -->|"POST /api/audit\n{entries, teamSize, useCase}"| C[API route]
    C --> D[checkRateLimit]
    D -->|blocked| E[429]
    D -->|ok| F[validateEntries]
    F -->|invalid| G[400]
    F -->|valid| H[runAudit - lib/auditEngine.ts]
    H --> I[generateSummary - lib/aiSummary.ts]
    I -->|ANTHROPIC_API_KEY set + reachable| J[Anthropic Messages API]
    I -->|unset or fails| K[Templated fallback summary]
    J --> L[createAudit - SQLite]
    K --> L
    L --> M["redirect to /audit/:id"]
    M --> N["GET /audit/:id (server component)"]
    N --> O[getAudit + toPublicView]
    O --> P[Results page: hero savings, per-tool breakdown, summary]
    P --> Q[LeadCaptureForm]
    Q -->|"POST /api/lead"| R[honeypot check]
    R -->|tripped| S[silently accept, don't store]
    R -->|clean| T[store lead + attach email/company to audit]
    T --> U[sendConfirmationEmail via Resend, or log if unset]
    P --> V[ShareLink -> copies /audit/:id]
    V --> W[Anyone visiting /audit/:id]
    W --> N
    N --> X[opengraph-image.tsx generates OG/Twitter card]
```

## Data flow: input → audit result

1. `SpendForm` (client component) holds one row per supported tool. Only checked rows
   are submitted. Form state is mirrored to `localStorage` on every change and restored
   on mount, satisfying "form state must persist across page reloads" without needing a
   backend round-trip just to remember what the user typed.
2. On submit, the form POSTs `{ entries, teamSize, useCase }` to `/api/audit`.
3. The route rate-limits by IP, validates the shape of every entry against `lib/pricing.ts`
   (unknown tool/plan ids are rejected outright — this is the main injection-shaped attack
   surface on this app, since `toolId` is used as an object key throughout), then calls
   `runAudit()`.
4. `runAudit()` is pure, synchronous, and has zero I/O — it's the "hardcoded rules" the
   spec asks for. It's the only piece of business logic in the app with a real test
   suite (`lib/__tests__/auditEngine.test.ts`), because it's the part a finance-literate
   person actually needs to be able to trust.
5. `generateSummary()` is the one place an LLM is called, wrapping a strict 8s timeout
   and try/catch so a slow or failed Anthropic API call never blocks the results page —
   it silently degrades to a deterministic templated paragraph built from the same
   `AuditResult` object.
6. The full result (spend, PII, recommendations, summary) is written to SQLite via
   `lib/store.ts` and the caller gets back a short id.
7. The results page at `/audit/[id]` re-fetches by id server-side on every request
   (`dynamic = "force-dynamic"`), so it never serves a stale cached page after a lead is
   attached or (in a future version) an audit is edited.
8. Emailing/lead capture and the public share view are deliberately decoupled from step
   4-6: the audit exists and is viewable immediately, before any email is collected,
   matching "email captured after value is shown, never before."

## Why this stack

- **Next.js (App Router) + TypeScript.** One deployable for form, API routes, results
  page, and OG image generation — no separate backend service to stand up in a 7-day
  window, while still giving real server-side routes (not a static site) for the audit
  engine and lead capture to live in. TypeScript because the audit engine's correctness
  depends on tool/plan ids staying in sync with `lib/pricing.ts`; untyped JS would let a
  typo in a plan id fail silently at 2am instead of at compile time.
- **Tailwind CSS.** Fast enough to hit the Lighthouse/accessibility bar without hand
  rolling a design system in a week, while still allowing the specific ledger-styled
  tokens in `globals.css` rather than a pre-built component library's default look.
- **SQLite (Node's built-in `node:sqlite` module)** instead of provisioning Supabase/Firebase/Postgres for
  an assessment project. It's a real, ACID, queryable relational database — not a JSON
  file — so the swap to Postgres later is a rewrite of `lib/db.ts` and `lib/store.ts`
  only; nothing in the routes or pages talks to the database directly. The tradeoff:
  SQLite doesn't survive a serverless platform's ephemeral filesystem (see below), which
  is the single biggest "would change before real launch" item in this doc.
- **No ORM.** Two tables, six queries total. Prisma/Drizzle would add a build step and
  a schema-migration story for a schema that fits in fifteen lines of raw SQL.

## What I'd change to handle 10k audits/day

At 10k audits/day (~7/minute sustained, spikier around a viral share moment), three
things in this MVP stop being acceptable and become the actual re-architecture:

1. **Database.** SQLite on a single instance's local disk is the first thing to break —
   most serverless hosts (Vercel included) don't guarantee a writable, persistent local
   filesystem between invocations. This needs to become managed Postgres (Supabase was
   the other option already scoped in the brief) with connection pooling (PgBouncer or
   Supabase's built-in pooler), so `lib/db.ts` becomes a `pg` or `postgres.js` client
   instead of a `node:sqlite` handle — everything above that layer is unchanged by
   design.
2. **Rate limiting.** The current fixed-window-per-IP limiter lives in the same SQLite
   file being hammered by real traffic, and it's not shared across function instances
   in a serverless deploy. This needs to move to a shared store — Upstash Redis is the
   natural fit on Vercel — using a sliding-window algorithm so a burst right at the
   window boundary can't double the effective limit.
3. **AI summary latency and cost.** At 10k/day, an 8-second synchronous Anthropic call
   in the request path (even with a fast fallback) adds real p95 latency and a real bill.
   I'd move summary generation off the critical path: return the audit result and a
   `"generating…"` state immediately, generate the summary async, and have the client
   poll or use a small SSE/WebSocket to fill it in — the fallback logic stays identical,
   it just stops blocking the response the user is waiting on.

Smaller items at that scale: the OG image route should cache aggressively (results
don't change after creation), and the honeypot-only bot protection would likely need a
second layer (Cloudflare Turnstile or similar) once the tool is popular enough to be a
scraping/spam target.

## Known limitation carried over from PRICING_DATA.md

Pricing figures were sourced via web search cross-referenced across multiple dated
secondary sources rather than a direct fetch of every vendor's live pricing page (some
require JS rendering that a plain fetch can't execute). Each number should be
re-verified against the live vendor page before this is trusted for a real user-facing
launch — flagged here and in `PRICING_DATA.md` rather than glossed over.
