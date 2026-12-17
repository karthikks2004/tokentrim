# Tests

Run them all with `npm test` (Vitest), or one file with `npx vitest run src/lib/engine/engine.test.ts`. CI runs lint, typecheck, tests and a production build on every push (`.github/workflows/ci.yml`).

**30 tests in 6 files.** 13 cover the cost engine, 3 the action plan, 4 the LLM reply checks, 2 share links, 3 the lead form and 5 the usage CSV import.

## Cost engine (`src/lib/engine/engine.test.ts`)

| # | Test | Why it matters |
| --- | --- | --- |
| 1 | Prices a plain request at list price | The base number every saving is measured from. |
| 2 | Per-lever savings add up to the total saving (**no double counting**) | Each lever is measured on what the levers before it left, so the bars on the results page sum exactly to the headline. |
| 3 | Never recommends a model that costs more than the current one | Protects against odd price lists (Groq's mid model costs more than its flagship). |
| 4 | Keeps a flagship model when the quality bar is frontier | A user who says "must stay frontier" never gets a smaller model. |
| 5 | Does not right-size or route a model already below the suggested tier | We do not push a team onto a bigger model, and we do not make a small model smaller. |
| 6 | Gives no caching saving for a model with no cache price | No made-up savings. |
| 7 | Uses the cheaper of cache or batch when a provider does not stack them | Matches how those providers bill. |
| 8 | Stacks cache and batch when the provider allows it | Matches OpenAI, Anthropic and xAI billing. |
| 9 | Flags a small, already-tight workload as efficient | Drives the honest "you are already lean" message. |
| 10 | Flags a large flagship workload as a Meterline fit | Drives the Meterline pitch only when savings pass $1,000 a month. |
| 11 | Returns at most three options, cheapest first | The "top 3 options" list. |
| 12 | Maps task and quality to the minimum tier | The tier table in MODEL_TIERS.md. |
| 13 | Rejects shares outside 0 to 1 and unknown models | The schema guards every entry point. |

## Action plan (`src/lib/engine/actions.test.ts`)

| # | Test |
| --- | --- |
| 14 | Lists one step per lever that saves money, biggest first, and the steps add up to the total |
| 15 | Gives no steps for a workload that is already lean |
| 16 | The cautious case never saves more than the expected case |

## LLM reply checks (`src/lib/intake/parse.test.ts`)

The intake model's reply is never trusted. These tests feed the parser the kinds of replies a model really sends.

| # | Test |
| --- | --- |
| 17 | Accepts a valid reply and marks nothing as guessed |
| 18 | Fills missing or bad fields with defaults and lists them as guessed |
| 19 | Rejects replies that are not JSON or have no lines |
| 20 | Drops made-up enum values (a task type or model not on the list) instead of trusting them |

## Share links (`src/lib/share/codec.test.ts`)

| # | Test |
| --- | --- |
| 21 | Round-trips the numbers and drops the workload label (which could name the company) |
| 22 | Rejects tampered, oversized or invalid links (unknown model, negative volume) |

## Lead form (`src/lib/leads/schema.test.ts`)

| # | Test |
| --- | --- |
| 23 | Normalises the email and defaults the optional fields |
| 24 | Rejects missing consent, a bad email and oversized fields |
| 25 | Accepts only the listed spend bands and caps the role length |

## Usage CSV import (`src/lib/usage/csv.test.ts`)

The import is plain parsing, no LLM, so it is tested like the engine.

| # | Test |
| --- | --- |
| 26 | Splits quoted cells that hold commas and escaped quotes |
| 27 | Matches console model names with date suffixes or prefixes to catalog ids, and returns null for unknown models |
| 28 | Sums rows per model, scales a 15-day file to 30 days and reads the cached share of input |
| 29 | Adds cache reads to input when the export lists them in a separate column |
| 30 | Refuses a file without model, input and output columns |

## Checked by hand

- `/api/intake` with no key returns 503 and the form still works.
- `/api/leads` with no database configured returns 503 with a plain message.
- `/r?w=…` renders the report and sets Open Graph and Twitter card tags; `/api/og?w=…` returns a 1200×630 PNG.
- `npm audit`: 0 vulnerabilities.
