# Pricing Data

Every number the audit engine uses lives in `lib/pricing.ts` and traces back to one of
the sources below. Pulled during submission week (verified 2026-07-17). AI tool pricing
changes often — Cursor, Windsurf, and Copilot all restructured billing at least once in
the last 12 months — so this file has a `verifiedDate` per tool and should be re-checked
before trusting it for anything beyond this assessment.

## Cursor
- Hobby (Free): $0 — https://cursor.com/pricing — verified 2026-07-17
- Pro: $20/mo — https://cursor.com/pricing — verified 2026-07-17
- Pro+: $60/mo — https://cursor.com/pricing — verified 2026-07-17
- Ultra: $200/mo — https://cursor.com/pricing — verified 2026-07-17
- Teams Standard: $40/user/mo — https://cursor.com/pricing — verified 2026-07-17
- Teams Premium: $120/user/mo — https://cursor.com/pricing — verified 2026-07-17
- Enterprise: custom — https://cursor.com/pricing — verified 2026-07-17

## GitHub Copilot
- Free: $0 — https://github.com/features/copilot/plans — verified 2026-07-17
- Pro: $10/user/mo — https://github.com/features/copilot/plans — verified 2026-07-17
- Pro+: $39/user/mo — https://github.com/features/copilot/plans — verified 2026-07-17
- Business: $19/user/mo — https://github.com/features/copilot/plans — verified 2026-07-17
- Enterprise: $39/user/mo — https://github.com/features/copilot/plans — verified 2026-07-17

## Claude (Anthropic consumer/business plans)
- Free: $0 — https://www.anthropic.com/pricing — verified 2026-07-17
- Pro: $20/mo — https://www.anthropic.com/pricing — verified 2026-07-17
- Max 5x: $100/mo — https://www.anthropic.com/pricing — verified 2026-07-17
- Max 20x: $200/mo — https://www.anthropic.com/pricing — verified 2026-07-17
- Team Standard: $25/user/mo — https://www.anthropic.com/pricing — verified 2026-07-17
- Team Premium: $125/user/mo — https://www.anthropic.com/pricing — verified 2026-07-17
- Enterprise: custom, ~$60/user/mo reported floor — https://www.anthropic.com/pricing — verified 2026-07-17

## ChatGPT
- Free: $0 — https://openai.com/chatgpt/pricing — verified 2026-07-17
- Plus: $20/mo — https://openai.com/chatgpt/pricing — verified 2026-07-17
- Pro: $200/mo — https://openai.com/chatgpt/pricing — verified 2026-07-17
- Business (formerly Team): $20/user/mo annual, $25/mo monthly — https://openai.com/chatgpt/pricing — verified 2026-07-17
- Enterprise: custom, ~$60/user/mo reported floor — https://openai.com/chatgpt/pricing — verified 2026-07-17

## Anthropic API direct (per model, per million tokens)
- Claude Haiku 4.5: $1.00 input / $5.00 output — https://www.anthropic.com/pricing — verified 2026-07-17
- Claude Sonnet 4.6: $3.00 input / $15.00 output — https://www.anthropic.com/pricing — verified 2026-07-17
- Claude Opus 4.8: $5.00 input / $25.00 output — https://www.anthropic.com/pricing — verified 2026-07-17

## OpenAI API direct (per model, per million tokens)
- GPT-5.4 (mid-tier): $2.50 input / $15.00 output — https://openai.com/api/pricing — verified 2026-07-17
- GPT-5.5 (flagship): $5.00 input / $30.00 output — https://openai.com/api/pricing — verified 2026-07-17

## Gemini
- AI Plus: $7.99/mo — https://gemini.google/subscriptions — verified 2026-07-17
- AI Pro: $19.99/mo — https://gemini.google/subscriptions — verified 2026-07-17
- AI Ultra (5x): $99.99/mo — https://gemini.google/subscriptions — verified 2026-07-17
- AI Ultra (20x): $200/mo — https://gemini.google/subscriptions — verified 2026-07-17
- API (Gemini 3.1 Pro): $2.00 input / $12.00 output per 1M tokens — https://ai.google.dev/pricing — verified 2026-07-17

## Windsurf (chosen as the 8th tool)
- Free: $0 — https://windsurf.com/pricing — verified 2026-07-17
- Pro: $20/mo — https://windsurf.com/pricing — verified 2026-07-17
- Max: $200/mo — https://windsurf.com/pricing — verified 2026-07-17
- Teams: $40/user/mo — https://windsurf.com/pricing — verified 2026-07-17
- Enterprise: custom — https://windsurf.com/pricing — verified 2026-07-17

## Note on sourcing method
These were pulled via web search rather than a direct fetch of each vendor's live pricing
page (several pricing pages require JS rendering or blocked automated fetches). Every
figure above was cross-confirmed across 2+ independent, dated secondary sources
that themselves cite the vendor's official page, since several vendors (Cursor, Copilot,
Windsurf) changed pricing structure at least once in the last 6 months and older cached
figures are actively misleading. **Before shipping this to real users, each number should
be re-verified directly against the live vendor page** — that's flagged as a known
limitation in ARCHITECTURE.md.
