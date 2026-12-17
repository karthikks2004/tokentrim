# TokenTrim

A free tool that tells an engineering team how much they could save on their LLM bill, and how.

Describe your workload (or type it in plain English), and TokenTrim prices it on today's official list prices, then applies five savings levers in a fixed order: right-sizing the model, routing simple requests to a smaller model, prompt caching, the batch API, and Meterline committed capacity.

Built for the Credex Round 1 assignment (fictional company: Meterline).

> Work in progress. See BUILD_LOG.md for daily progress.

## Run it locally

```bash
npm ci
npm run dev       # http://localhost:3000
npm test          # engine and validation tests
npm run typecheck
```

Secrets go in `.env.local`, which is git-ignored. Never commit keys.
