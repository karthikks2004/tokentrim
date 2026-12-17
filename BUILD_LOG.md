# Build log

## Day 1: 17 Dec 2026

- Read the brief and listed the six required features and the deliverables.
- Set up Next.js 15, TypeScript, Tailwind, Zod and Vitest.
- Checked prices on each provider's official pricing page (OpenAI, Google Gemini, Mistral, Groq, xAI, DeepSeek) and wrote them into a typed catalog with the source URL and date.
- Found that DeepSeek publishes only two models, so it has no mid tier. Found that Gemini, Mistral and Groq either say batch does not stack with caching or do not say; the engine assumes it does not stack unless the provider says it does.
- Wrote the cost engine: five levers in a fixed order, each measured on what the earlier levers left, so the savings add up with no double counting.
- First test run caught a bug: routing was sending some "must stay frontier" requests to a smaller model. Fixed: frontier lines never route.
- 13 tests pass. Added CI (lint, typecheck, test, build).

Next: plain-English intake with schema checks, the workload form, and the results page.
