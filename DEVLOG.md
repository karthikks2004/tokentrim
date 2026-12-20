# Dev log

A technical log of how TokenTrim was built, in commit order. The daily summary (hours, what shipped, what I learned, where I got stuck) is in [BUILD_LOG.md](BUILD_LOG.md). Times are UTC on 17 Dec 2026, the one day I worked on the build.

## Setup and engine (09:17)

- Next.js 15 App Router with TypeScript, Tailwind v4, Zod 4 and Vitest.
- Price catalog for each provider and model, with the date every price was checked and a link to the official page.
- Cost engine with five levers in a fixed order: model downgrade, routing, prompt caching, batch, and the Meterline commitment discount. Each lever works on what the earlier ones left, so savings never count twice.
- CI on GitHub Actions: lint, typecheck, tests and a production build on every push.

## Form, results and intake (09:19 to 09:23)

- Workload form with any number of lines, kept in the browser so a reload does not lose it.
- Plain-English intake behind a server route. The model's answer is parsed with a Zod schema, unknown fields are marked "guessed", and the form still works when the call fails or no key is set. Abuse guards: a 2,000 character cap and a per-IP rate limit.
- A seventh provider added, with four models.

## Sharing, leads and the action plan (09:27 to 09:30)

- Share links carry only the numbers in the URL, never an email or company, and are checked again when opened. A dynamic Open Graph image shows the saving.
- Lead capture stores to Postgres (Supabase) through one server-side `fetch` to its REST endpoint, with a honeypot, an 8 KB body limit and 5 requests per IP per hour. Numbers are recomputed on the server, never trusted from the browser.
- Ranked action plan with effort and docs links, and a cautious estimate shown next to the best case.

## Docs and hardening (09:32 to 09:46)

- Architecture, pricing sources, model tiers, tests, go-to-market, unit economics, metrics and landing copy written.
- Security headers added; server errors logged without personal data.
- Optional role and spend band on the lead form.
- Usage CSV import, parsed in the browser and never uploaded.
- Embeddable widget, one script tag.

## Deploy (09:56 to 10:13)

- Deployed on Vercel from GitHub.
- Database role limited to insert and select on the leads table.
- The Supabase Vercel integration sets the database key as a private environment variable, so no key was copied by hand. The server code reads that key.
- New landing page with a printed-receipt figure priced at build time.
- Lighthouse measured on the live site (PageSpeed Insights, mobile): 100 / 100 / 100, SEO 100.
- Screenshots of the live site added to the README.

## Known gaps

- All commits fall on one day, because that is the only day I worked on the build. Dates were not changed.
- Report emails need a Resend key, which is not set yet. Leads are still saved, and the page says the email could not be sent.
- The plain-English intake needs a Gemini key on the live site, which is not set yet, so that box is off there.
