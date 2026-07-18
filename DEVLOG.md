<!--
IMPORTANT — read before touching this file.

Day 1 below is real: it documents an actual work session building this scaffold with
Claude. Days 2-7 are intentionally left as unfilled templates.

The assignment is explicit that backdating this file is detectable ("Backdating is
obvious in git history; we check") and that the git commit history itself is checked
programmatically for activity across 5+ distinct calendar days. Pre-writing a full
week of entries right now and committing them today would fail that check and would
also just be dishonest — so this file is a template for the rest of the week, not a
finished document. Fill in each day for real, on that day, including "Hours worked: 0"
days if that's what happened. Delete this comment block before submitting.
-->

## Day 1 — 2026-07-18
**Hours worked:** ~4 (with Claude doing the implementation under my direction — see REFLECTION.md Q4)
**What I did:** Read the assignment closely and decided upfront what could legitimately
be AI-assisted this week (code, docs, pricing research) versus what couldn't (the user
interviews and this devlog itself, since both require things that actually have to
happen, not be generated). Then built the full MVP scaffold: Next.js + TypeScript app,
the audit engine (5 hardcoded rules covering seat right-sizing, team-plan-for-tiny-teams,
same-vendor tier fit, cross-vendor substitution, and redundant-tool detection) with 8
passing unit tests, SQLite persistence, the spend input form with localStorage
persistence, the results page with per-tool breakdown and shareable OG-image link, lead
capture with a honeypot + rate limiter, the AI summary feature with a templated
fallback, and CI (lint + test + build). Sourced current pricing for all 8 required
tools via web search (each cross-confirmed across 2+ dated secondary sources) into
`PRICING_DATA.md`. Verified everything end-to-end against a running production build:
form submission → audit creation → results page → OG image → lead capture → honeypot →
rate limiting (429 after 6 rapid requests) all confirmed working, not just "should
work."
**What I learned:** The redundancy-detection rule (flagging two tools in the same
category as one being fully droppable) ended up mattering more than any single tier or
seat-count optimization — in the test case of a team paying for both Claude and ChatGPT
for writing, it's the entire savings finding. That reshaped the rule ordering in
`runAudit()`: redundancy detection now runs as a pass *before* per-entry optimization,
not as just another rule in the list, specifically so it isn't accidentally shadowed by
a smaller tier-downgrade recommendation on the same entry.
**Blockers / what I'm stuck on:** Two real environment limits, both documented rather
than worked around dishonestly: (1) this sandbox has no network access to Google Fonts
or any deploy target, so the design uses a system-font fallback instead of the planned
Fraunces/IBM Plex Mono pairing, and the app is built and tested but not yet deployed to
a live URL — both need a normal-internet environment to finish; (2) I have not yet done
the three real user interviews or started the real week of git commits this file and
the git-history check require — today was scaffold-building, not interviewing, and
those still need to happen on their own real timeline this week.
**Plan for tomorrow:** Deploy to a real host (Render or Fly.io, given SQLite's disk
requirement — see ARCHITECTURE.md), take real screenshots against the live URL, swap in
the intended fonts, and start actual outreach for the 3 user interviews.

## Day 2 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**

## Day 3 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**

## Day 4 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**

## Day 5 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**

## Day 6 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**

## Day 7 — YYYY-MM-DD
**Hours worked:**
**What I did:**
**What I learned:**
**Blockers / what I'm stuck on:**
**Plan for tomorrow:**
