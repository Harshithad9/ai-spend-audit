# Tests

All automated tests live in `lib/__tests__/auditEngine.test.ts` and cover the audit
engine specifically, per the brief ("Minimum: 5 tests covering the audit engine
specifically. They must actually run. We will run them.") There are 8.

Run them with:

```bash
npx vitest run
```

(or `npm test`, aliased to the same command — see `package.json`)

## What's covered

| # | Test | What it covers | Why it matters |
|---|------|-----------------|-----------------|
| 1 | `flags idle seats when paid seats exceed declared team size` | Seat right-sizing (Rule 1) | Most literal "you're paying for something nobody uses" case — 5 paid seats, team of 3, expects exactly $38/mo (2 idle seats × $19) |
| 2 | `recommends downgrading a Team-tier plan bought for 2 seats to an individual plan` | Team-plan-for-tiny-teams (Rule 2) | Directly matches the brief's own worked example ("Team for 2 users is overkill") |
| 3 | `recommends stepping down from a top tier when usage is light and single-purpose` | Same-vendor tier right-sizing (Rule 3) | Catches Claude Max 20x / Cursor Ultra bought reflexively without matching usage |
| 4 | `recommends switching tools when a same-category competitor is 30%+ cheaper for the use case` | Cross-vendor substitution (Rule 4) | The "substantially cheaper alternative tool" requirement — asserts both the action and that the specific $10 savings figure is correct, not just that *some* savings were found |
| 5 | `flags the more expensive of two overlapping chat assistants as fully droppable` | Redundancy detection across entries (the pre-pass in `runAudit`) | The single highest-value case in practice — paying for two chat assistants doing the same job — and confirms the *more expensive* one is dropped, not an arbitrary one |
| 6 | `surfaces a credits note for high API spend without counting it as guaranteed savings` | "Paying retail vs. credits" (Rule 5) | Asserts `monthlySavings === 0` for a speculative recommendation — the test that guards against the headline number being inflated with unguaranteed savings |
| 7 | `does not manufacture savings for a well-fit, low-spend setup` | The "you're spending well" honesty path | Directly tests the brief's anti-pattern warning: "Don't manufacture savings" |
| 8 | `sums monthly savings across tools and multiplies by 12 for the annual figure` | Aggregation math in `runAudit` | The hero number on the results page — if this is wrong, everything downstream is wrong regardless of per-tool correctness |

## What's intentionally not covered by automated tests

- API routes (`app/api/**/route.ts`) — validation, rate limiting, and the honeypot were
  smoke-tested manually end-to-end against a running `next start` server (results
  documented in `DEVLOG.md`, Day 1) rather than with integration tests, given the time
  budget. `validateEntries()` in particular is a good candidate for unit tests in
  Round 2 if this project continues.
- UI components — no component/e2e test runner (Playwright, RTL) was set up this week.
  Given a fixed budget, testing effort went to the audit engine specifically because
  that's the piece the brief explicitly calls out as needing to be "defensible," and
  it's the only piece of logic with no visual feedback loop when it's wrong.
- `lib/aiSummary.ts`'s live API path isn't tested (would require a real or mocked
  Anthropic API call); the fallback path was exercised manually by running with
  `ANTHROPIC_API_KEY` unset, which is the state the CI environment is in.
