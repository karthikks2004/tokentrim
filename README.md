# TokenTrim

**A free tool that tells an engineering team how much they could save on their LLM bill, and exactly how.**

Describe your workloads (or type them in plain English). TokenTrim prices them on today's official list prices from 7 providers, applies five savings levers in a fixed order, and gives you a ranked action plan: what to change, what each step saves, and how long it takes.

Built for the Credex Round 1 assignment (fictional company: Meterline).

- **Live site:** https://tokentrim-taupe.vercel.app
- **Lighthouse (mobile, live site, 17 Dec):** Performance 100 · Accessibility 100 · Best Practices 100 · SEO 100
- **Docs:** [Architecture](ARCHITECTURE.md) · [Tests](TESTS.md) · [Pricing sources](PRICING_SOURCES.md) · [Model tiers](MODEL_TIERS.md) · [Prompts](PROMPTS.md) · [Go-to-market](GTM.md) · [Unit economics](UNIT_ECONOMICS.md) · [Metrics](METRICS.md) · [Landing copy](LANDING_COPY.md) · [Customer conversations](CUSTOMER_CONVERSATIONS.md) · [Build log](BUILD_LOG.md) · [Dev log](DEVLOG.md) · [Retro](RETRO.md)

## Screenshots

| Landing page | Results |
| --- | --- |
| ![Landing page with the example receipt](docs/screenshots/landing.png) | ![Estimated monthly bill and the Meterline offer](docs/screenshots/results.png) |
| **Action plan and savings by lever** | **On a phone** |
| ![Ranked action plan and lever chart](docs/screenshots/action-plan.png) | ![Mobile view of the landing page](docs/screenshots/mobile.png) |

## What it does

1. **Workload form.** Any number of workloads, 26 models across OpenAI, Anthropic, Google Gemini, Mistral, Groq, xAI and DeepSeek, each with task type, quality bar, repeated-prompt share and batchable share. Saved in your browser.
2. **Plain-English intake.** "200k support chats a month on GPT-6.3 Astra, half the prompt is the same system text" becomes form values. Every field the text did not state is marked *guessed*. The model's reply is checked field by field; if anything fails, you get the form.
3. **Deterministic engine.** Five levers, in order: right-size the model, route easy requests down a tier, prompt caching, batch API, Meterline committed capacity. Each lever is measured on what the earlier ones left, so nothing is counted twice.
4. **Results.** Today vs after, saving per lever, a one-line reason per workload, the three cheapest options across all providers, a **ranked action plan**, and a **cautious estimate** next to the expected one. Meterline is pitched only above $1,000/month saved; under $50 (or 10%) you are told honestly that you are already lean, and offered price-drop alerts.
5. **Lead capture.** Email the report or join the price-drop list, with optional company, role and monthly spend band. Stored in Postgres, sent by transactional email, with consent, a honeypot, length limits and a per-IP rate limit. Numbers are recomputed on the server.
6. **Usage CSV import.** Drop a usage export from your provider's console; it is read in your browser (never uploaded), grouped by model and scaled to 30 days. Anything the file can't tell (task type, quality bar) is marked *guessed*.
7. **Embeddable widget.** One script tag (`<script src="…/embed.js"></script>`) puts a small calculator in any blog post. Only `/embed` may be framed; every other page sends `frame-ancestors 'none'`.
8. **Share links.** `/r?w=…` rebuilds the report from numbers alone (no email, company or workload names), with a dynamic Open Graph image and Twitter card.

## Run it locally

```bash
npm ci
cp .env.example .env.local   # optional: every key is optional
npm run dev                  # http://localhost:3000
npm test                     # 30 tests
npm run lint && npm run typecheck && npm run build
```

With no keys set, the calculator, results and share links all work; intake and email show a plain "switched off" message. To enable lead storage, run `supabase/schema.sql` once in the Supabase SQL editor.

## Decisions

Five trade-offs, and why each went the way it did.

1. **The engine runs in the browser, not on a server.**
   *Gave up:* one central place to change the math without a deploy. *Got:* instant results, zero cost per calculation, and a tool that works even when every external service is down. The server re-runs the same pure function only where it must not trust the browser (the emailed report and the share preview).

2. **Levers applied in a fixed order, each on what was left.**
   *Gave up:* a "best possible ordering" search. *Got:* per-lever savings that add up exactly to the total, which is tested. Showing a $9,000 saving made of levers that add to $14,000 would destroy trust in the first minute.

3. **When a provider does not say batch and caching stack, assume they do not.**
   *Gave up:* bigger headline numbers for Gemini, Mistral and Groq. *Got:* estimates that under-promise. Meterline's pitch only works if the first number a customer sees turns out to be true.

4. **Share links carry the numbers, not a database id.**
   *Gave up:* short links and the ability to revoke a link. *Got:* no personal data stored for sharing at all, no extra table, and links that work forever. Workload names are dropped too, because "Acme refunds bot" names the company.

5. **Provider switching is off by default.**
   *Gave up:* the largest possible savings (Mistral and DeepSeek undercut most flagships). *Got:* recommendations a team can ship this week. Changing provider means new contracts, new evals and new failure modes; the user opts in with one checkbox and sees the bigger number.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zod · Vitest · Supabase (Postgres) · Resend · Gemini API (intake only) · Vercel · GitHub Actions.

## Security

- Keys are read only in server code; `server-only` breaks the build if a server module reaches the browser.
- `.env*` is git-ignored; `.env.example` holds names only.
- Every input is checked with Zod and has a length cap. The LLM's reply is treated as untrusted input.
- Per-IP limits on intake (10/hour) and leads (5/hour); hard daily LLM spend cap ($5).
- The leads table has row-level security on and no public policies.
- `npm audit`: 0 vulnerabilities.
