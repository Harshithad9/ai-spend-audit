<!--
DRAFT — a realistic spreadsheet-style starting point, not a finished answer. Numbers
below are explicitly rough estimates (per the brief: "approximate numbers > no
numbers"), but you should sanity-check every assumption against what you actually
believe about Techvruk's business and adjust before submitting. Delete this comment.
-->

# Economics

## What's a converted lead worth to Techvruk

Working backward from a plausible Techvruk consultation-to-customer path: if a
consultation converts to a paying engagement roughly 1 in 8 times (a reasonable rate
for a warm, self-qualified lead — this person just saw their own real spend data, not a
cold prospect), and a typical early Techvruk engagement is worth something in the
**$3,000-$8,000** range in first-contract value, a converted consultation lead is worth
roughly **$400-$1,000** in expected value. A raw email-captured lead who hasn't
requested a consultation is worth a fraction of that — call it **$15-$40** — since most
of those convert to nothing beyond a future nurture-email open.

*(These first-contract-value numbers are a placeholder — swap in Techvruk's real
average deal size if you have access to it; the rest of the math below scales linearly
with this input.)*

## CAC at each channel from GTM.md

| Channel | Cost | Est. leads produced | CAC |
|---|---|---|---|
| Direct outreach to network (Days 1-5) | $0 (time only) | 3-5 warm leads from 10-15 audits | ~$0 cash, high time cost |
| Reddit/IH community posts | $0 | 5-10 leads per 40-60 audits | $0 cash |
| Newsletter/creator partnerships | $0 (exchange for exclusive data, not payment) | 10-20 leads if 2-3 creators cover it | $0 cash, real time cost negotiating |
| Techvruk's existing customer conversations (unfair channel) | ~$0 marginal | Depends entirely on Techvruk's existing pipeline volume | Effectively $0 — this is the channel worth over-indexing on if it's real |

At $0 cash CAC across every $0-budget channel by design, the real constraining
resource in month one isn't ad spend, it's **founder time** — every channel above
requires someone actually doing the outreach, posting, and relationship-building.

## What conversion rate makes this profitable

If a converted lead is worth ~$400-$1,000 (blended average, weighted toward the
smaller number since most leads are email-only, not consultation requests) and the
all-in cost per audit (hosting + the marginal Anthropic API summary call) is under
$0.05, this is profitable at an extremely low conversion rate — even 1 in 500 audits
producing a consultation lead clears the direct compute cost by orders of magnitude.
The real profitability question isn't "does this cover its own hosting bill" (it
trivially does), it's **"does the founder time spent building and promoting this tool
produce more consultation pipeline than the same hours spent on direct sales
outreach"** — which is the actual tradeoff Techvruk is making by greenlighting this as
a lead-gen investment instead of, say, another SDR hour.

## What would have to be true for $1M ARR in 18 months

Assuming this tool's job is purely lead generation (not itself a revenue line), "$1M
ARR" has to mean $1M in *new Techvruk revenue attributable to this channel*. Working
backward from a $5,000 average first-contract value and a 20% close rate on
consultation-stage leads (optimistic but not absurd for a self-qualified, warm lead):

- Need **200 closed deals** → **1,000 consultation-stage leads** (at 20% close)
- At a generous 15% of *all* completed audits producing a consultation-worthy
  (>$500/mo savings) result, that requires **~6,700 completed audits** over 18 months
  — roughly **370/month**, up from the ~50-60/week-one estimate in `GTM.md`.
- That's a realistic *volume* target for a tool with genuine organic sharing (the OG
  share-card mechanic exists specifically to make this compound rather than require
  linear ad spend) but it is **not** realistic on $0 marketing spend alone past the
  first month or two — it requires either Techvruk's existing distribution being larger
  than assumed above, or a real (if modest) paid acquisition budget kicking in by
  month 3-4 once the free channels are saturated.
- The riskiest assumption in this whole chain is the 15% "high-savings" rate holding at
  scale — it's plausible for the first cohort (early adopters who suspect they're
  overpaying are exactly who tries a tool like this first) but likely to decay as the
  audience broadens to people who aren't already suspicious of their AI spend.

**Bottom line: $1M ARR in 18 months is achievable if and only if the unfair
distribution channel (Techvruk's existing customer conversations) is materially larger
than the organic/community channels alone — the free channels in GTM.md get this to a
respectable lead-gen side-channel, not to $1M on their own.**
