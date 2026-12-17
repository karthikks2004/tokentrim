// Model price catalog. All prices are USD per 1M tokens, read from each
// provider's official pricing page on the date in CHECKED.
// See PRICING_SOURCES.md and MODEL_TIERS.md for the reasoning behind each row.

export type Tier = "small" | "mid" | "flagship";

export const TIER_RANK: Record<Tier, number> = { small: 0, mid: 1, flagship: 2 };

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "groq"
  | "xai"
  | "deepseek";

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  sourceUrl: string;
  /** Fraction taken off every token by the batch API, or null if there is none. */
  batchDiscount: number | null;
  /** True when the provider says the batch discount also applies to cached input. */
  batchStacksWithCache: boolean;
  /** Cost of writing a prompt into the cache, as a multiple of the input price. */
  cacheWriteMultiplier: number;
  notes: string;
}

export interface ModelPrice {
  id: string;
  provider: ProviderId;
  name: string;
  tier: Tier;
  input: number;
  output: number;
  /** Price of a cache hit, or null when the model has no prompt caching. */
  cachedInput: number | null;
}

export const CHECKED = "2026-12-17";

export const PROVIDERS: Record<ProviderId, ProviderInfo> = {
  openai: {
    id: "openai",
    name: "OpenAI",
    sourceUrl: "https://developers.openai.com/api/docs/pricing",
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    cacheWriteMultiplier: 1.25,
    notes: "Batch halves every price, cached input included.",
  },
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing",
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    cacheWriteMultiplier: 1.25,
    notes: "5-minute cache writes cost 1.25x input. Batch is 50% off and stacks with caching.",
  },
  google: {
    id: "google",
    name: "Google Gemini",
    sourceUrl: "https://aistudio.google.com/docs/pricing",
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    cacheWriteMultiplier: 1,
    notes:
      "Implicit caching, no write charge today (1.25x writes for Gemini 4 from 12 Jan 2027). The page does not say batch stacks with caching, so we assume it does not.",
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    sourceUrl: "https://docs.mistral.ai/inference/pricing",
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    cacheWriteMultiplier: 1,
    notes: "Batch is 50% off (docs.mistral.ai/inference/batch-processing). Stacking is not stated, so we assume it does not.",
  },
  groq: {
    id: "groq",
    name: "Groq",
    sourceUrl: "https://console.groq.com/docs/models",
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    cacheWriteMultiplier: 1,
    notes: "Cached input is 50% off on GPT-OSS only. Batch is 50% off and does not stack with caching (console.groq.com/docs/batch).",
  },
  xai: {
    id: "xai",
    name: "xAI",
    sourceUrl: "https://docs.grok.com/developers/pricing",
    batchDiscount: 0.2,
    batchStacksWithCache: true,
    cacheWriteMultiplier: 1,
    notes: "Batch is 20% off all token types, cached included. Prices below 200k-token prompts.",
  },
  deepseek: {
    id: "deepseek",
    name: "DeepSeek",
    sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing",
    batchDiscount: null,
    batchStacksWithCache: false,
    cacheWriteMultiplier: 1,
    notes: "Peak-hour prices (off-peak is half). No batch API. Only two models, so there is no mid tier.",
  },
};

export const MODELS: ModelPrice[] = [
  // OpenAI
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", tier: "flagship", input: 8, output: 40, cachedInput: 0.4 },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", tier: "mid", input: 2, output: 10, cachedInput: 0.1 },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", tier: "mid", input: 1, output: 5, cachedInput: 0.05 },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", tier: "small", input: 0.1, output: 0.5, cachedInput: 0.01 },
  // Anthropic
  { id: "fable-5.2", provider: "anthropic", name: "Fable 5.2", tier: "flagship", input: 8, output: 40, cachedInput: 0.2 },
  { id: "opus-5.5", provider: "anthropic", name: "Opus 5.5", tier: "flagship", input: 4, output: 20, cachedInput: 0.2 },
  { id: "sonnet-5.5", provider: "anthropic", name: "Sonnet 5.5", tier: "mid", input: 2, output: 10, cachedInput: 0.1 },
  { id: "haiku-5.5", provider: "anthropic", name: "Haiku 5.5", tier: "small", input: 0.1, output: 0.5, cachedInput: 0.01 },
  // Google
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", tier: "flagship", input: 4, output: 20, cachedInput: 0.2 },
  { id: "gemini-4-neon", provider: "google", name: "Gemini 4 Neon", tier: "flagship", input: 3, output: 15, cachedInput: 0.15 },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", tier: "mid", input: 1.5, output: 7.5, cachedInput: 0.075 },
  { id: "gemini-3.5-flash-lite", provider: "google", name: "Gemini 3.5 Flash-Lite", tier: "small", input: 0.3, output: 2.5, cachedInput: 0.03 },
  { id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", tier: "small", input: 0.25, output: 1.5, cachedInput: 0.025 },
  // Mistral
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", tier: "flagship", input: 0.7, output: 2.1, cachedInput: 0.07 },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", tier: "mid", input: 0.15, output: 0.6, cachedInput: null },
  { id: "ministral-14b", provider: "mistral", name: "Ministral 14B", tier: "small", input: 0.2, output: 0.2, cachedInput: null },
  { id: "ministral-8b", provider: "mistral", name: "Ministral 8B", tier: "small", input: 0.15, output: 0.15, cachedInput: null },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 3B", tier: "small", input: 0.1, output: 0.1, cachedInput: null },
  // Groq
  { id: "groq-gpt-oss-120b", provider: "groq", name: "GPT-OSS 120B (Groq)", tier: "flagship", input: 0.33, output: 0.71, cachedInput: 0.165 },
  { id: "groq-qwen3.8-27b", provider: "groq", name: "Qwen3.8 27B (Groq, preview)", tier: "mid", input: 0.8, output: 4, cachedInput: null },
  { id: "groq-gpt-oss-20b", provider: "groq", name: "GPT-OSS 20B (Groq)", tier: "small", input: 0.17, output: 0.36, cachedInput: 0.085 },
  // xAI
  { id: "grok-4.7", provider: "xai", name: "Grok 4.7", tier: "flagship", input: 2, output: 6, cachedInput: 0.5 },
  { id: "grok-4.5", provider: "xai", name: "Grok 4.5", tier: "mid", input: 2, output: 6, cachedInput: 0.3 },
  { id: "grok-4.3", provider: "xai", name: "Grok 4.3", tier: "small", input: 1.25, output: 2.5, cachedInput: 0.2 },
  // DeepSeek
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", tier: "flagship", input: 1.32, output: 3.96, cachedInput: 0.044 },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek Flash", tier: "small", input: 0.3, output: 1.2, cachedInput: 0.006 },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): ModelPrice | undefined {
  return BY_ID.get(id);
}
