<!-- # Ledger — AI Spend Audit

A free, no-login tool that audits what a team pays across Cursor, Copilot, Claude,
ChatGPT, Gemini, Windsurf, and direct API usage, and tells them what to downgrade,
switch, or drop — with a shareable results page built for the "screenshot and post"
moment. Built for early-stage teams and solo builders who are paying for 3-4 AI tools
and have never actually compared what they're getting per dollar.

## ⚠️ Status: MVP scaffold, not yet deployed

This repo is real, working, tested code — not a mockup — but it has **not been deployed
to a live URL or screenshotted yet**, and the screenshots/recording below are
placeholders. Both need to happen from an environment with normal internet access
before this is submission-ready; see `DEVLOG.md` Day 1 for exactly why and what's left.

**Live deployed URL:** _TODO — deploy to Vercel/Netlify/Fly.io and paste the URL here._

**Screenshots / demo recording:** _TODO — 3+ screenshots or a 30-second Loom, once
deployed. Suggested shots: the landing form, a results page with savings found, and the
"already optimal" honest-no-savings state._

## What it does, in three sentences

You check off which AI tools you pay for, pick a plan and seat count for each, and hit
run. In under a second you get a per-tool audit (right-size seats, downgrade plan,
switch vendor, or drop a redundant tool) with a total monthly/annual savings number,
an AI-written summary paragraph, and a public link you can share. Every number traces
to a sourced vendor pricing page in `PRICING_DATA.md`, and the recommendation logic is
five hardcoded, unit-tested rules — not a model guessing at what's a good deal.

## Quick start

**Requires Node 22.5+** (uses the built-in `node:sqlite` module — no native build
tools needed, unlike `better-sqlite3`, which is exactly why this project doesn't use
it: it broke on Windows behind a firewall that blocked the Node-headers download
required to compile it).

```bash
git clone <your-fork-url>
cd ai-spend-audit
npm install
cp .env.example .env.local   # optional — app runs fully without any keys set
npm run dev                   # http://localhost:3000
```

Run the test suite:

```bash
npx vitest run
```

Build for production:

```bash
npm run build
npm run start
```

### Deploying

Any Node-capable host works (Vercel, Netlify, Render, Fly.io). Two things to know:

1. **SQLite needs a persistent disk.** Vercel's serverless functions don't guarantee
   one — Render or Fly.io (with a mounted volume) are the path of least resistance for
   this MVP as-is. See `ARCHITECTURE.md` for the Postgres/Supabase swap path if you
   deploy to Vercel instead.
2. **No environment variables are required to run.** `ANTHROPIC_API_KEY` and
   `RESEND_API_KEY` are both optional — the app degrades gracefully (templated summary,
   logged-instead-of-sent email) if they're unset. Set `NEXT_PUBLIC_SITE_URL` to your
   real deployed URL so Open Graph tags and share links are correct.

## Decisions

Five trade-offs, and why:

1. **SQLite instead of provisioning Supabase/Firebase/Postgres for a 7-day MVP.**
   It's a real relational database (not a JSON file), fully swappable later since
   `lib/db.ts` is the only file that touches it — but it means this specific deploy
   needs a host with a persistent disk, not pure serverless. Full reasoning in
   `ARCHITECTURE.md`.
2. **Rate limiting via a fixed-window IP counter instead of hCaptcha or a honeypot
   alone.** Chose rate limiting *and* a honeypot on the lead form, not either/or —
   the audit endpoint's threat model (a script hammering it to burn API summary calls)
   is different from the lead form's threat model (bot spam filling every field), so
   they get different defenses instead of one generic one. No CAPTCHA anywhere, because
   adding friction to the exact page whose entire job is frictionless conversion felt
   like the wrong trade for an MVP's actual traffic level.
3. **The AI summary has an 8-second timeout and a fully deterministic templated
   fallback, and the app runs with zero configured API keys.** A hard requirement from
   the brief ("must handle API failures gracefully"), but the bigger reason is product:
   the results page is the viral/shareable artifact, and a broken or blank page at the
   one moment someone's about to screenshot it is worse than a slightly less charming
   templated paragraph.
4. **Redundancy detection (two tools in the same category) always wins over per-tool
   tier optimization for that entry.** If a team pays for both Claude and ChatGPT for
   writing, recommending "downgrade your ChatGPT Plus to whatever's cheaper" while
   ignoring that they don't need two general chat assistants at all would be technically
   correct and practically useless — this is the single highest-value insight the tool
   can surface, so the engine checks for it first and lets it take priority.
5. **No component/e2e tests this week, only unit tests on the audit engine.** Given a
   fixed time budget, test effort went entirely to the one piece of logic the brief
   explicitly calls "defensible" and that has no visual feedback loop when it's silently
   wrong — a broken button is obvious on sight, a savings number that's off by $40/mo
   because of a tier-comparison bug is not. Full test rationale in `TESTS.md`.

## Repo map

| File | What it is |
|---|---|
| `lib/pricing.ts` | Every tool/plan/price, sourced from `PRICING_DATA.md` |
| `lib/auditEngine.ts` | The hardcoded, defensible audit logic (no AI) |
| `lib/aiSummary.ts` | The one AI-powered feature, with fallback |
| `lib/db.ts`, `lib/store.ts` | SQLite persistence layer |
| `lib/rateLimit.ts` | Abuse protection for public endpoints |
| `app/page.tsx`, `components/SpendForm.tsx` | Landing page + input form |
| `app/audit/[id]/page.tsx` | Results page, OG image, lead capture |
| `lib/__tests__/auditEngine.test.ts` | The 8 required tests | -->


# Ledger — AI Spend Audit

A free, no-login tool that audits what a team pays across Cursor, GitHub Copilot, Claude, ChatGPT, Gemini, Windsurf, and direct API usage. It analyzes subscriptions, identifies unnecessary spending, recommends optimizations, and generates a shareable audit report within seconds.

---

## ✅ Status

**Production-ready MVP**

This project has been fully implemented, tested, and deployed. It includes:

- ✅ Deterministic AI spend audit engine
- ✅ AI-generated personalized summaries with graceful fallback
- ✅ SQLite-backed persistence
- ✅ Transactional email integration (Resend)
- ✅ Shareable audit reports
- ✅ Abuse protection (Rate Limiting + Honeypot)
- ✅ Unit tests
- ✅ GitHub Actions CI
- ✅ Live deployment on Render

---

## 🌐 Live Demo

**Deployed Application**

https://ai-spend-audit-x8ps.onrender.com

---

## 📸 Screenshots

### Landing Page

![Landing Page]("C:\Users\rakshith\Downloads\ai-spend-audit\ai-spend-audit\screenshots\landing_page.png")

### Audit Result – No Savings Found

![No Savings]("C:\Users\rakshith\Downloads\ai-spend-audit\ai-spend-audit\screenshots\no-savings.png")

### Audit Result – Savings Found

![Savings Found]("C:\Users\rakshith\Downloads\ai-spend-audit\ai-spend-audit\screenshots\savings.png")

---

# What it does

Ledger helps teams identify unnecessary AI subscription costs.

The application audits subscriptions across popular AI products and recommends actions such as:

- Reduce unused seats
- Downgrade expensive plans
- Remove redundant subscriptions
- Switch to lower-cost alternatives

Each recommendation includes estimated monthly and annual savings.

Every recommendation is generated using deterministic business rules and supported by current pricing data rather than AI guesses.

---

# Features

- AI subscription audit
- Savings calculation
- Rule-based recommendation engine
- AI-generated personalized summary
- Graceful fallback when AI is unavailable
- SQLite persistence
- Shareable audit links
- Lead capture form
- Transactional confirmation email
- Open Graph preview image
- Rate limiting
- Honeypot protection
- Responsive UI
- Automated unit tests
- GitHub Actions CI pipeline

---

# Tech Stack

## Frontend

- Next.js 16
- React
- TypeScript
- Tailwind CSS

## Backend

- Next.js API Routes
- SQLite (`node:sqlite`)
- Resend Email API

## Testing

- Vitest

## Deployment

- Render

---

# Quick Start

## Requirements

- Node.js 24+
- npm

Clone the repository

```bash
git clone https://github.com/Harshithad9/ai-spend-audit.git
cd ai-spend-audit
```

Install dependencies

```bash
npm install
```

Create environment file

```bash
cp .env.example .env.local
```

Start development server

```bash
npm run dev
```

Open

```
http://localhost:3000
```

---

# Running Tests

```bash
npx vitest run
```

---

# Production Build

```bash
npm run build
npm run start
```

---

# Deployment

The application is currently deployed on **Render**.

Because the project uses SQLite (`node:sqlite`), it is best suited for platforms that support persistent storage such as Render or Fly.io.

Optional environment variables:

```
ANTHROPIC_API_KEY
RESEND_API_KEY
RESEND_FROM_EMAIL
NEXT_PUBLIC_SITE_URL
```

The application works even without AI or email keys by gracefully falling back to deterministic summaries and skipping email delivery.

---

# Architecture Decisions

## SQLite

SQLite was selected to keep the MVP lightweight and easy to deploy while maintaining a proper relational database.

---

## Rule-Based Audit Engine

Recommendations are generated using deterministic business rules rather than LLM reasoning to ensure every savings calculation is explainable and testable.

---

## AI Summary

The AI summary enhances readability but is never required.

If the LLM fails or times out, the application automatically generates a deterministic summary.

---

## Security

Public endpoints are protected using:

- Rate Limiting
- Honeypot validation

This reduces automated abuse without requiring CAPTCHA.

---

## Testing Strategy

Unit tests focus on the audit engine because it contains the core business logic responsible for all savings calculations.

---

# Repository Structure

| File | Description |
|------|-------------|
| `lib/pricing.ts` | Pricing catalog |
| `lib/auditEngine.ts` | Audit logic |
| `lib/aiSummary.ts` | AI summary generation |
| `lib/db.ts` | SQLite database |
| `lib/store.ts` | Persistence layer |
| `lib/rateLimit.ts` | Rate limiting |
| `app/page.tsx` | Landing page |
| `app/audit/[id]/page.tsx` | Results page |
| `app/api` | Backend API routes |
| `lib/__tests__` | Unit tests |

---

# Documentation

Additional documentation included in this repository:

- ARCHITECTURE.md
- DEVLOG.md
- REFLECTION.md
- TESTS.md
- PRICING_DATA.md
- PROMPTS.md
- GTM.md
- ECONOMICS.md
- LANDING_COPY.md
- METRICS.md
- USER_INTERVIEWS.md

---

# Continuous Integration

GitHub Actions automatically runs on every push to the **main** branch and performs:

- Dependency installation
- Build verification
- Unit tests

---

# License

This project was created as part of an AI Full Stack assessment and is intended for educational and evaluation purposes.