# Metrics

One number matters most: **qualified leads per week**, meaning emails from teams whose own changes plus Meterline would save over $1,000 a month. Visits and calculations are only useful if they lead there.

## Funnel metrics

| Metric | Definition | Target | How it is measured |
| --- | --- | --- | --- |
| Calculator start rate | Visitors who press Calculate ÷ visitors | 40% | Privacy-friendly page analytics (cookie-free, e.g. Vercel Analytics) plus one custom event |
| Lead rate | Emails left ÷ calculations | 10% | Rows in `leads` ÷ calculate events |
| **Qualified leads / week** | Leads with `monthly_saving > 1000` | Grow week on week | `select count(*) from leads where monthly_saving > 1000 and created_at > now() - interval '7 days'` |
| Share rate | Share links copied ÷ calculations | 5% | Event on "Copy share link" |
| Share visits | Visits to `/r` | — | Page analytics |
| Call booking rate | Calls booked ÷ qualified leads | 20% | Meterline's CRM |

## Quality metrics

| Metric | Why | Target |
| --- | --- | --- |
| Intake parse success | Share of plain-English entries that give at least one valid line | > 90% |
| Fields marked "guessed" per intake | Too many means the prompt or form is unclear | < 3 |
| Price freshness | Days since the catalog was last checked | ≤ 14 |
| Lighthouse (mobile) | Performance / Accessibility / Best Practices | ≥ 85 / 90 / 90 (measured 17 Dec on the live site: 100 / 100 / 100, SEO 100) |
| p95 intake latency | Slow intake makes people quit | < 4 s |

## Guardrail metrics

| Metric | Alarm |
| --- | --- |
| LLM spend per day | Hits the $5 cap two days in a row → check for abuse |
| 429 responses per day | Sudden rise → someone is scripting the endpoints |
| Email bounce rate | Over 5% → fake emails, add confirmation |
| Unsubscribes / deletion requests | Any → handle within 48 hours |

## What is not tracked

No cookies for ads, no fingerprinting, no third-party trackers. The tool asks people to trust it with their spend; tracking them quietly would break that.
