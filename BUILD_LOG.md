# Build log

## Day 1: 17 Dec 2026

- Read the brief and listed the six required features and the deliverables.
- Set up Next.js 15, TypeScript, Tailwind, Zod and Vitest.
- Checked prices on each provider's official pricing page (OpenAI, Google Gemini, Mistral, Groq, xAI, DeepSeek) and wrote them into a typed catalog with the source URL and date.
- Found that DeepSeek publishes only two models, so it has no mid tier. Found that Gemini, Mistral and Groq either say batch does not stack with caching or do not say; the engine assumes it does not stack unless the provider says it does.
- Wrote the cost engine: five levers in a fixed order, each measured on what the earlier levers left, so the savings add up with no double counting.
- First test run caught a bug: routing was sending some "must stay frontier" requests to a smaller model. Fixed: frontier lines never route.
- 13 tests pass. Added CI (lint, typecheck, test, build).

- Built the workload form (any number of lines, saved in the browser so a reload keeps it) and the results view: headline numbers, savings per lever, a one-line reason per workload and the three cheapest options across all providers.
- Caught a hydration bug: the first line's id used the clock, so the server and browser HTML differed. Gave it a fixed id.
- Added plain-English intake: a server route calls a small Gemini model, and every field of its reply is checked with Zod. Anything the text did not say is filled with a default and marked "guessed". Guards: length limit, 10 calls per IP per hour, $5 daily spend cap, 15 s timeout. With no API key the form still works. 4 tests on the LLM reply checks; 17 tests in total.
- `npm audit` flagged PostCSS (inside Next.js). Pinned PostCSS 8.5.35 with an npm override; audit now clean.
- Could not open the app in a real browser here, so the visual check and Lighthouse run wait for the deploy.

- Added Anthropic as a seventh provider (4 models), checked on its official pricing page.
- Share links: the URL carries the workload numbers (base64url JSON), checked with the same schema as the form on the way back in. Workload names are dropped because they can name the company. Added `/r` (server-rendered, noindex) with Open Graph and Twitter tags, and `/api/og`, which draws a 1200×630 preview with the saving.
- Lead capture: `/api/leads` stores email, optional company and the encoded workload in Supabase Postgres (REST, service-role key on the server only, RLS on with no policies) and sends the report through Resend. Consent box, hidden honeypot field, 8 KB body limit, 5 per IP per hour. The server recomputes the numbers instead of trusting the browser. Dropped the Supabase client library: two `fetch` calls were enough.
- Action plan: each lever's saving becomes a step with what to change, an effort estimate and the provider's page, sorted biggest first. Added a cautious estimate (60% cache hits, half the routing) so nobody plans around the best case.
- Checked the Gemini model id for intake against Google's model list (`gemini-3.1-flash-lite`, has a free tier).
- Docs: ARCHITECTURE, PRICING_SOURCES, MODEL_TIERS, TESTS, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, README with five decisions, and the customer conversation notes page.
- 24 tests pass; lint, typecheck and build clean.
- Could not run Lighthouse here (no browser can be installed in this build machine). It runs against the live site after deploy.

Next: push to GitHub, deploy, connect the database, email and intake keys, run Lighthouse on mobile, then fill in the customer conversations as they happen.
