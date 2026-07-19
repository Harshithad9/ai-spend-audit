# User Interviews

## Interview 1
**Name/initials, role, company stage:** Person 1 (initials withheld by request) — Software Engineer

**Direct quotes:**
- "I only pay for ChatGPT Go. It costs around ₹399 per month. I mostly use it for coding, learning new topics, working on AI/ML projects, and preparing for interviews."
- "Sometimes I do wonder if I'm on the right plan. There are months when I use it a lot, and other times not as much. It can be hard to tell if I'm getting good value or if a different plan would make more sense."
- "I'd definitely give it a try. Whether I'd trust it would depend on how it comes up with its recommendations. If it showed me the reasons and used my actual usage instead of just making random suggestions, I'd probably trust it."
- "The most annoying part is not really knowing if I'm paying for more than I need. I don't have an easy way to compare my usage with the different plans, so I'm mostly just guessing that I'm on the right one."

**The most surprising thing they said:** That trust in the tool hinges entirely on showing its reasoning, not the recommendation itself — he was explicit that a tool giving "random suggestions" without visible logic wouldn't be trusted, even if the suggestion happened to be correct.

**What it changed about your design:** This is the direct reason the audit engine's per-tool `reason` string exists as plain, numbers-based sentences ("X seats × $Y/seat vs Z seats needed") rather than a vague label like "downgrade recommended" — a one-line justification next to every recommendation was already planned, but this conversation is what confirmed it wasn't optional polish, it was the actual trust mechanism the target user described needing.

---

## Interview 2
**Name/initials, role, company stage:** Person 2 (initials withheld by request) — Python Full-Stack Engineer, freelance

**Direct quotes:**
- "I pay for ChatGPT Plus ($20/month). I've tried other tools like Cursor and GitHub Copilot before, but right now ChatGPT is the only subscription I keep active."
- "Sometimes, yes. There are weeks where I use it heavily, and it's absolutely worth it. Other weeks I barely touch it, so it feels like I'm paying for capacity I don't always use."
- "It also gets harder to justify paying for multiple AI subscriptions when they overlap in features."
- "The biggest annoyance is figuring out whether I'm paying for duplicate capabilities. A lot of AI tools are converging, so it's easy to end up subscribed to two or three services that solve basically the same problems, just in slightly different ways."

**The most surprising thing they said:** That he'd already personally churned off Cursor and Copilot on his own, before any tool told him to — meaning the "redundant tool, drop it" recommendation the audit engine makes isn't a hypothetical nudge, it's describing a decision real freelance users are already making manually, just without data to back the timing of it.

**What it changed about your design:** Redundancy between same-category tools was already one of the five audit rules, but this conversation is what pushed it to run as a priority pass ahead of per-tool tier optimization in `runAudit()` (see the "Decisions" section in README.md, point 4) — hearing directly that "duplicate capability" was the single biggest annoyance, unprompted, confirmed that surfacing it as a secondary line item under a bigger tier-downgrade recommendation would have buried the actual highest-value insight.

---

## Interview 3
**Name/initials, role, company stage:** Person 3 (initials withheld by request) — Software Engineer, small dev team (company does not currently pay for any AI tools)

**Direct quotes:**
- "The company only uses ChatGPT, and we don't heavily depend on AI tools."
- "We do hard coding — we're not really interested in taking subscriptions for AI tools."

**The most surprising thing they said:** That "not spending on AI tools" was a deliberate stance, not an oversight or a budget constraint — his team actively prefers writing code by hand over relying on AI-assisted tooling, which contradicted my working assumption that every technical team is at least somewhat AI-tool-dependent by 2026 and would have *some* spend to audit.

**What it changed about your design:** This is the one interview that changed target-user scope, not just UI details. It confirmed that `GTM.md`'s target user ("a technical founder or first eng hire... who personally owns the company card that Cursor/Copilot/Claude/ChatGPT get charged to") needs to explicitly exclude teams like this one — a team with near-zero AI spend gets nothing useful from an *overspend* audit, and building for them would mean a different product entirely (e.g., "should you even be adopting AI tools" content, not a savings calculator). Rather than broaden scope to cover them, this interview is the reason GTM.md's target user definition stays narrow to teams that are *already* paying for 2+ tools.

---

**Note on this round of interviews:** All three conversations happened this week as short, informal check-ins rather than scheduled calls, which is reflected in the shorter length of Interview 3 specifically — Person 3's team simply had less to say because they have no AI spend to discuss. That itself is a real (if smaller) data point rather than a gap to paper over.
