# Architecture

TokenTrim is one Next.js 15 app (App Router, TypeScript) deployed on Vercel. There is no separate backend: the server parts are Next.js route handlers.

```
Browser                                   Server (Vercel functions)                External
───────                                   ─────────────────────────                ────────
Workload form ──(localStorage)            
   │                                      
   ├─ "Describe it in plain English" ──▶  POST /api/intake ──────────────────────▶ Gemini API
   │                                        length check, IP limit, $ cap          (JSON mode)
   │                                        Zod check of every field ◀──────────── 
   │  ◀── form values + "guessed" marks ──  
   │
   ├─ Calculate (runs in the browser) ──▶ cost engine (pure TypeScript)
   │        └─ results, action plan, saving range
   │
   ├─ Email me this report ───────────▶  POST /api/leads ───────────────────────▶ Supabase (Postgres)
   │                                        Zod, honeypot, IP limit,              ▶ Resend (email)
   │                                        numbers recomputed on the server
   │
   └─ Share link /r?w=… ──────────────▶  /r  (server-rendered report, noindex)
                                          /api/og?w=…  (1200×630 PNG, edge)
```

## Parts

| Part | Where | Notes |
| --- | --- | --- |
| Price catalog | `src/lib/pricing/catalog.ts` | 7 providers, 26 models, per-1M-token prices with source URL and check date. Plain data, reviewed by hand. |
| Cost engine | `src/lib/engine/engine.ts` | Pure functions, no network, no randomness. Same input, same output, in the browser and on the server. |
| Action plan | `src/lib/engine/actions.ts` | Turns each lever's saving into a step with effort and a link to the provider's page, plus a cautious saving estimate. |
| Validation | `src/lib/engine/schema.ts`, `src/lib/leads/schema.ts` | One Zod schema per input, shared by the form, the LLM parser, share links and the API. |
| Intake | `src/app/api/intake/route.ts`, `src/lib/intake/*` | The only LLM call. See PROMPTS.md. |
| Share links | `src/lib/share/codec.ts`, `src/app/r`, `src/app/api/og` | The link holds the workload numbers, base64url-encoded. No database row, no email, no company, no labels. |
| Leads | `src/app/api/leads/route.ts`, `src/lib/server/leads.ts`, `supabase/schema.sql` | Supabase REST with the service-role key, server only. RLS on with no policies. |
| Abuse guards | `src/lib/server/guards.ts` | Per-IP hourly limits and the daily LLM spend cap. |

## Why the engine runs in the browser

The math is cheap and deterministic, so it runs where the user is: instant results, no server cost per calculation, and it works even if every external service is down. The server re-runs the same engine only where it must not trust the browser: the lead email and the share preview.

## Data and privacy

- Workloads are stored only in the user's own browser (localStorage) until they choose to share or email.
- A share link carries numbers only. Workload names are dropped because a name like "Acme refunds bot" can identify the company.
- A lead row stores the email, an optional company, the encoded workload and two totals. Nothing else.
- Keys (`GEMINI_API_KEY`, `SUPABASE_SECRET_KEY` (or the older `SUPABASE_SERVICE_ROLE_KEY`), `RESEND_API_KEY`) are read only in server code. The `server-only` package makes the build fail if a server module is imported into the browser. `.env*` is git-ignored; `.env.example` lists names only.

## Known limits and what changes at scale

- **Rate limits and the spend cap live in memory.** On Vercel each function instance has its own memory, so the real limit is "per instance". That is fine for launch traffic; the next step is a small Postgres table (or Upstash Redis) keyed by IP hash and day.
- **No queue for email.** If Resend is down, the lead is saved and the user is told the email failed. A retry job is the next step.
- **Prices are edited by hand.** A weekly CI job that diffs each provider page and opens a pull request is planned (see METRICS.md for why price freshness matters).
