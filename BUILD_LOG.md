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

Next: shareable result URL with an OG image, then email capture once the database and email accounts exist.
