# Build log

The brief was released on 15 Dec 2026 and is due on 21 Dec 2026, 11:59 PM IST. I started on Day 3 and submitted early, on Day 3, because I am away on a planned trip from 18 Dec and could not work on it after that. Every entry below is honest about that.

## Day 1 — 2026-12-15

**Hours worked:** 0

**Shipped today:** Nothing. The brief arrived; I had not started.

**Learned:** —

**Stuck on:** —

**Tomorrow:** —

## Day 2 — 2026-12-16

**Hours worked:** 0

**Shipped today:** Nothing. I did not work on the assignment this day.

**Learned:** —

**Stuck on:** —

**Tomorrow:** Read the brief and start the build.

## Day 3 — 2026-12-17

**Hours worked:** HOURS_TODAY

**Shipped today:**

- Next.js 15 + TypeScript + Tailwind + Zod + Vitest app, CI on GitHub Actions (lint, typecheck, tests, build).
- Price catalog for 7 providers and 26 models, each price checked on the provider's official page today (PRICING_SOURCES.md).
- Cost engine with five levers applied in a fixed order (downgrade, routing, caching, batch, Meterline commitment), each measured on what the earlier levers left, so savings never double count.
- Workload form with any number of lines, saved in the browser so a reload keeps it.
- Plain-English intake: a small model turns a description into form values, every field is checked with Zod, anything not stated is marked "guessed", and the form still works if the call fails or the key is missing.
- Results page: headline numbers, per-line reason, top three options per line, a lever chart, a ranked action plan with effort and docs links, and a cautious estimate (60% cache hits, half the routing) next to the best case.
- Honest "already efficient" path with a price-drop signup when savings are under $50 or under 10%.
- Lead capture: email plus optional company, role and spend band, stored in Supabase Postgres, report emailed through Resend, honeypot, 8 KB body cap, 5 per IP per hour, numbers recomputed on the server.
- Share links that carry only the numbers (no email, company or workload names), a dynamic Open Graph image with the saving, and Twitter card tags.
- Bonus: usage CSV import (parsed in the browser, never uploaded) and an embeddable widget (one script tag).
- Security headers, all 12 required Markdown files, 30 tests.
- Deployed on Vercel from GitHub. Lead storage switched on through Supabase's Vercel integration, so no key was ever copied by hand; a test lead from the live site landed in the table.
- New landing page: a printed-receipt figure that prices the starting workload at build time and shows each lever being cut off the bill, then how it works, the five levers, the price sources and an FAQ.

**Learned:**

- Providers disagree on whether batch and cache discounts stack. I only stack them where the provider says so; everywhere else the engine assumes they do not.
- Putting the workload in the share URL instead of a database row means a shared report needs no storage, can't leak an email, and still re-validates on the way in.

**Stuck on:**

- Lighthouse could not run on the build machine (no browser could be installed there), so I measured it on the live site with PageSpeed Insights: mobile 100 Performance, 100 Accessibility, 100 Best Practices, 100 SEO.
- The commit rule asks for 5 distinct days. All my commits are from 17 Dec, because that is the only day I worked. I chose not to fake dates.

**Tomorrow:** Away from 18 Dec, so the build was finished today.

## Day 4 — 2026-12-18

**Hours worked:** 0 — away on a planned trip; the build was finished on Day 3.

## Day 5 — 2026-12-19

**Hours worked:** 0 — away on a planned trip.

## Day 6 — 2026-12-20

**Hours worked:** 0 — away on a planned trip.
