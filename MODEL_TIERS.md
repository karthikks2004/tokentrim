# Model tiers

The engine never compares raw model names. It compares **tiers**: `flagship`, `mid` and `small`. A tier is the model's place in its own provider's line-up, not a claim that every flagship is equally good.

## How each model got its tier

- **flagship**: the provider's top general model, the one it recommends for hard reasoning and agent work.
- **mid**: the provider's "balanced" model, sold as most of the quality at a fraction of the price.
- **small**: the provider's fastest, cheapest model for high-volume, simple jobs.

Where a provider has two models at one level (Google's Gemini 4 Carbon and Neon, OpenAI's Sol and Terra), both keep that tier and the engine picks whichever is cheaper for the workload.

## Odd cases, stated openly

- **DeepSeek has no mid tier.** It publishes only two models. A workload that needs "mid" on DeepSeek can only go up to V4 Pro, so with provider switching off the engine keeps it there.
- **Groq's mid model costs more than its flagship.** Qwen3.8 27B (preview) is priced above GPT-OSS 120B. The engine handles this with one rule: *never recommend a model that costs more than the current one.* So it will not "right-size" anyone onto Qwen.
- **xAI's mid and flagship have the same list price.** Grok 4.5 and 4.7 differ only in cached-input price, so right-sizing between them saves little; caching does most of the work.
- **Mistral's flagship is cheaper than other providers' small models.** That is why provider switching is off by default: a cross-provider jump is a bigger change (new API, new evals) than a model swap, and the user should opt in.

## Which tier a task needs

The lowest tier we would trust, by task and the user's quality bar:

| Quality bar | Classification, Summarisation | Chat, RAG | Code, Agentic |
| --- | --- | --- | --- |
| Must stay frontier | flagship | flagship | flagship |
| Good enough | small | mid | mid |
| Cheapest that works | small | small | mid |

Code and agent work never drop below mid, because mistakes there cost more than tokens: a broken pull request or a wrong tool call wastes engineer time.

"Must stay frontier" also turns routing off. If a team says every request needs the best model, we do not send a share of them to a smaller one.

## Routing shares

Routing sends an assumed share of "easy" requests one tier down:

| Task | Share routed |
| --- | ---: |
| Classification | 50% |
| Chat | 40% |
| Summarisation | 30% |
| RAG | 30% |
| Code | 20% |
| Agentic | 10% |

These are starting assumptions, not measurements. The results page also shows a cautious case with half these shares and a 60% cache hit rate, so nobody plans around the best case.
