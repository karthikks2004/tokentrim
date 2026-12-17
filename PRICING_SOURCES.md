# Pricing sources

Every price in `src/lib/pricing/catalog.ts` was read from the provider's own official pricing page on **17 Dec 2026**. Prices are USD per 1 million tokens, standard (pay-as-you-go) tier, shortest-context band where a provider has more than one.

| Provider | Official page | Batch API | Batch + cache stack? | Cache write cost |
| --- | --- | --- | --- | --- |
| OpenAI | https://developers.openai.com/api/docs/pricing | 50% off | Yes | 1.25× input |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 50% off | Yes (page says the discounts combine) | 1.25× input (5-minute cache) |
| Google Gemini | https://aistudio.google.com/docs/pricing | 50% off | Not stated, assumed no | None today; 1.25× for Gemini 4 from 12 Jan 2027 |
| Mistral | https://docs.mistral.ai/inference/pricing | 50% off | Not stated, assumed no | None |
| Groq | https://console.groq.com/docs/models | 50% off | No (Groq batch docs) | None; cached input only on GPT-OSS |
| xAI | https://docs.grok.com/developers/pricing | 20% off | Yes | None |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | None | n/a | None |

## Models

| Model | Provider | Tier | Input | Cached input | Output |
| --- | --- | --- | ---: | ---: | ---: |
| GPT-6.3 Astra | OpenAI | flagship | 8.00 | 0.40 | 40.00 |
| GPT-6.2 Sol | OpenAI | mid | 2.00 | 0.10 | 10.00 |
| GPT-6.1 Terra | OpenAI | mid | 1.00 | 0.05 | 5.00 |
| GPT-6 Luna | OpenAI | small | 0.10 | 0.01 | 0.50 |
| Fable 5.2 | Anthropic | flagship | 8.00 | 0.20 | 40.00 |
| Opus 5.5 | Anthropic | flagship | 4.00 | 0.20 | 20.00 |
| Sonnet 5.5 | Anthropic | mid | 2.00 | 0.10 | 10.00 |
| Haiku 5.5 | Anthropic | small | 0.10 | 0.01 | 0.50 |
| Gemini 4 Carbon | Google | flagship | 4.00 | 0.20 | 20.00 |
| Gemini 4 Neon | Google | flagship | 3.00 | 0.15 | 15.00 |
| Gemini 4 Hydrogen | Google | mid | 1.50 | 0.075 | 7.50 |
| Gemini 3.5 Flash-Lite | Google | small | 0.30 | 0.03 | 2.50 |
| Gemini 3.1 Flash-Lite | Google | small | 0.25 | 0.025 | 1.50 |
| Mistral Large 4 | Mistral | flagship | 0.70 | 0.07 | 2.10 |
| Mistral Small 4 | Mistral | mid | 0.15 | – | 0.60 |
| Ministral 14B | Mistral | small | 0.20 | – | 0.20 |
| Ministral 8B | Mistral | small | 0.15 | – | 0.15 |
| Ministral 3 3B | Mistral | small | 0.10 | – | 0.10 |
| GPT-OSS 120B | Groq | flagship | 0.33 | 0.165 | 0.71 |
| Qwen3.8 27B (preview) | Groq | mid | 0.80 | – | 4.00 |
| GPT-OSS 20B | Groq | small | 0.17 | 0.085 | 0.36 |
| Grok 4.7 | xAI | flagship | 2.00 | 0.50 | 6.00 |
| Grok 4.5 | xAI | mid | 2.00 | 0.30 | 6.00 |
| Grok 4.3 | xAI | small | 1.25 | 0.20 | 2.50 |
| DeepSeek V4 Pro | DeepSeek | flagship | 1.32 | 0.044 | 3.96 |
| DeepSeek Flash | DeepSeek | small | 0.30 | 0.006 | 1.20 |

"–" means the model has no prompt-cache price, so the caching lever saves nothing on it.

## Choices made where pages were unclear

- **Stacking not stated → assume no stacking.** The engine then bills the cheaper of "cached" or "batched" for those requests. This under-states savings rather than over-states them.
- **DeepSeek peak price.** DeepSeek charges half off-peak. We use peak, since most product traffic happens in the day.
- **Long-context bands ignored.** Some providers charge more above a prompt size (Anthropic Haiku above 100K tokens, xAI above 200K). The form caps nothing, but the catalog uses the short-prompt price; the results page says so.
- **Preview models included only where marked.** Groq's Qwen3.8 27B is a preview model and is labelled as one.

## Keeping it fresh

Prices change often. The check date is shown on every results page. Updating is a one-file change in `catalog.ts` plus this table; tests fail if a model loses its tier or provider.
