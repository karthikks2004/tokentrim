# Go-to-market

TokenTrim is a free tool whose job is to find teams that Meterline can save real money for, and to earn their trust before any sales call.

## Who it is for

**Primary: the engineer or tech lead who owns the LLM bill at a 10–200 person software company.** They ship an AI feature, the bill grew faster than usage, and finance has started asking about it. They can change a model id or a prompt today, but they have no time to read seven pricing pages.

**Secondary: the founder or finance lead** who gets the shared link. They do not care about cache hit rates; they care about the headline number and whether the team can be trusted to act on it. The share link and its preview image are built for them.

**Not for (yet):** large enterprises with negotiated contracts (list prices do not apply to them) and hobby projects under $50 a month (the tool tells them honestly that they are already lean).

## Why they would use it

1. **It answers "how", not just "how much".** Every saving comes with a ranked step, an effort estimate and the provider's own page. Most calculators stop at a number.
2. **It is honest.** Assumptions are visible, a cautious estimate is shown next to the expected one, and small workloads are told not to bother. That honesty is the trust Meterline sells on.
3. **No sign-up.** The result shows before any email is asked for.

## Channels, in order

| # | Channel | Why it fits | First move | Cost |
| --- | --- | --- | --- | --- |
| 1 | Developer communities where people post LLM bills (r/LocalLLaMA, r/OpenAI, Hacker News "Ask HN" threads, Indie Hackers) | People already ask "is $X/month normal?" there | Answer real questions with a share link to their own numbers, not a pitch | Time only |
| 2 | "Price drop" posts | Every provider price cut is news; we already track every price | When a price changes, post which workloads it helps and by how much, with the tool linked | Time only |
| 3 | Share links | Each report sent to a CFO is an ad with real numbers in it | Preview image shows the saving; report links back to "check your own" | Free |
| 4 | SEO pages per model pair ("GPT-6.3 Astra vs Gemini 4 Neon cost") | High intent, long tail, generated from the catalog we already have | 20 pages from the catalog, each with a live calculator | Time only |
| 5 | Meterline's own sales team | They need qualified leads | Every lead over $1,000/month saving goes to them with the full report attached | Existing team |

## The funnel

1. Visit → runs the calculator (target 40% of visitors).
2. Sees results → leaves an email for the report or the price-drop list (target 10% of those who run it).
3. Lead with over $1,000/month saving → Meterline call (target 20% book a call).
4. Call → committed-capacity customer (target 25%).

See METRICS.md for how each step is measured and UNIT_ECONOMICS.md for what each step is worth.

## First 30 days

- Week 1: launch post on Hacker News "Show HN" and two subreddits, with an honest note on assumptions. Collect every piece of feedback in an issue.
- Week 2: run the 3 customer conversations' follow-ups; fix the biggest confusion they show.
- Week 3: publish the first "price drop" post and 10 model-pair pages.
- Week 4: review the funnel numbers; double down on whichever channel brought leads with real savings, not just visits.
