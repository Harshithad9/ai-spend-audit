# Metrics

## North Star metric: **Audits completed with savings found ≥ $100/mo**

Not raw audits completed, and not signups. An audit where the tool found nothing
meaningful to change is still a good, honest product outcome (the brief is explicit:
don't manufacture savings) — but it's not the outcome that drives the business, because
it's not the outcome that converts to a lead or a screenshot. This is a B2B lead-gen
tool wearing a free-utility costume; the metric needs to track the thing that actually
produces a qualified lead for Techvruk, not just usage. "DAU" would be actively
misleading here — nobody runs an AI spend audit daily, or even monthly; this is a
use-it-once-when-you-remember-to tool, closer in shape to a mortgage calculator than a
habit-forming app.

## 3 input metrics that drive the North Star

1. **Completion rate (started form → got a result).** If this is low, the North Star
   can't move no matter how good the audit engine is — it means the form itself is the
   leak. Directly actionable: which tool row or field causes drop-off.
2. **Average tools entered per audit.** The redundancy-detection rule (two tools, same
   category) is the single highest-value recommendation the engine makes, and it can
   only fire when someone enters 2+ tools. A user who enters only 1 tool structurally
   can't hit the higher-savings outcomes. This metric is a leading indicator for whether
   onboarding copy needs to nudge "list everything you pay for, not just your main one."
3. **Share-link click-through (link created → link opened by someone else).** This is
   the entire viral loop the brief asks the results page to be designed around. If
   audits are being completed but nobody's sharing them, the on-screen "hero" moment
   (the savings number + OG card) isn't compelling enough, and that's a design problem
   to fix before spending on distribution.

## What I'd instrument first

Completion rate, broken down by which form field the user was on when they abandoned
(client-side event on each row's checkbox and on final submit). It's the cheapest
signal to collect (no backend needed beyond a simple event log) and it's upstream of
every other metric — a broken or confusing form makes every other number meaningless
to interpret.

## What number triggers a pivot decision

**If completion rate is healthy (>50%) but share-link click-through stays under 5% for
four consecutive weeks with 100+ completed audits**, that's the signal to pivot the
growth mechanism. It would mean people find enough value to finish the audit but not
enough to tell anyone — i.e., the tool works but isn't inherently viral, and the plan
can't keep assuming organic sharing is the primary channel. At that point the GTM plan
shifts from "build the shareable artifact and let it spread" to actively seeding it in
the communities in `GTM.md` and/or adding a stronger incentive to share (e.g., a
referral perk, per the brief's own bonus scope) rather than assuming the product sells
itself.
