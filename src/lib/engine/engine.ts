// Deterministic cost engine. No network calls and no randomness, so the same
// workload always gives the same numbers.
//
// Levers are applied in a fixed order and each lever is measured against the
// bill left over by the levers before it. That is why the per-lever savings
// add up exactly to the total saving and nothing is counted twice.

import {
  MODELS,
  PROVIDERS,
  TIER_RANK,
  getModel,
  type ModelPrice,
  type Tier,
} from "../pricing/catalog";
import type { Quality, TaskType, WorkloadLine } from "./schema";

export const LEVER_ORDER = [
  "downgrade",
  "routing",
  "caching",
  "batch",
  "commitment",
] as const;
export type Lever = (typeof LEVER_ORDER)[number];

export const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Right-size the model",
  routing: "Route simple requests to a smaller model",
  caching: "Prompt caching",
  batch: "Batch API",
  commitment: "Meterline committed capacity",
};

/** Assumed share of requests that are simple enough for one tier down. */
export const ROUTING_SHARES: Record<TaskType, number> = {
  chat: 0.4,
  classification: 0.5,
  summarisation: 0.3,
  code: 0.2,
  rag: 0.3,
  agentic: 0.1,
};

export interface EngineOptions {
  /** Let the right-size step pick a model from another provider. */
  allowProviderSwitch: boolean;
  /** Share of repeated-prefix tokens that hit the cache. */
  cacheHitRate: number;
  /** Meterline committed-capacity discount on the final bill. */
  commitmentDiscount: number;
  routingShares: Record<TaskType, number>;
}

export const DEFAULT_OPTIONS: EngineOptions = {
  allowProviderSwitch: false,
  cacheHitRate: 0.9,
  commitmentDiscount: 0.2,
  routingShares: ROUTING_SHARES,
};

/** Lowest tier we would trust for this task at this quality bar. */
export function minimumTier(task: TaskType, quality: Quality): Tier {
  if (quality === "frontier") return "flagship";
  const hard = task === "code" || task === "agentic";
  if (quality === "good-enough") {
    return task === "classification" || task === "summarisation" ? "small" : "mid";
  }
  return hard ? "mid" : "small";
}

function tierBelow(tier: Tier): Tier | null {
  if (tier === "flagship") return "mid";
  if (tier === "mid") return "small";
  return null;
}

interface LeverSet {
  caching: boolean;
  batch: boolean;
}

/** Cost of one request in USD. */
export function requestCost(
  model: ModelPrice,
  line: Pick<WorkloadLine, "avgInputTokens" | "avgOutputTokens" | "repeatedPrefixShare">,
  levers: LeverSet,
  hitRate: number,
): number {
  const provider = PROVIDERS[model.provider];
  const perM = 1_000_000;
  const prefix = line.avgInputTokens * line.repeatedPrefixShare;
  const rest = line.avgInputTokens - prefix;
  const out = (line.avgOutputTokens * model.output) / perM;

  const plainInput = (line.avgInputTokens * model.input) / perM;
  let cachedInput = plainInput;
  if (levers.caching && model.cachedInput !== null && prefix > 0) {
    const prefixCost =
      prefix *
      (hitRate * model.cachedInput +
        (1 - hitRate) * model.input * provider.cacheWriteMultiplier);
    cachedInput = Math.min(plainInput, (prefixCost + rest * model.input) / perM);
  }

  const unbatched = cachedInput + out;
  if (!levers.batch || provider.batchDiscount === null) return unbatched;

  const keep = 1 - provider.batchDiscount;
  if (provider.batchStacksWithCache) return unbatched * keep;
  // Discounts do not stack: the provider bills the cheaper of the two.
  return Math.min(unbatched, (plainInput + out) * keep);
}

/** Monthly cost of a line on one model with the given levers. */
function monthlyOnModel(
  model: ModelPrice,
  line: WorkloadLine,
  levers: LeverSet,
  hitRate: number,
): number {
  const b = levers.batch ? line.batchableShare : 0;
  const batched = requestCost(model, line, { ...levers, batch: true }, hitRate);
  const live = requestCost(model, line, { ...levers, batch: false }, hitRate);
  return line.requestsPerMonth * (b * batched + (1 - b) * live);
}

function listCost(model: ModelPrice, line: WorkloadLine): number {
  return monthlyOnModel(model, line, { caching: false, batch: false }, 0);
}

function candidates(tier: Tier, current: ModelPrice, anyProvider: boolean): ModelPrice[] {
  return MODELS.filter(
    (m) =>
      TIER_RANK[m.tier] >= TIER_RANK[tier] &&
      (anyProvider || m.provider === current.provider),
  );
}

function cheapest(models: ModelPrice[], line: WorkloadLine): ModelPrice | null {
  let best: ModelPrice | null = null;
  for (const m of models) {
    if (!best || listCost(m, line) < listCost(best, line)) best = m;
  }
  return best;
}

export interface LineStep {
  lever: Lever;
  costAfter: number;
  saving: number;
}

export interface LineOption {
  model: ModelPrice;
  monthlyCost: number;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPrice;
  recommendedModel: ModelPrice;
  routedModel: ModelPrice | null;
  routedShare: number;
  currentCost: number;
  optimisedCost: number;
  /** Cost after every lever except the Meterline commitment. */
  costBeforeCommitment: number;
  steps: LineStep[];
  topOptions: LineOption[];
  belowSuggestedTier: boolean;
  reason: string;
}

interface Plan {
  model: ModelPrice;
  routed: ModelPrice | null;
  routedShare: number;
}

function planCost(
  plan: Plan,
  line: WorkloadLine,
  levers: LeverSet,
  hitRate: number,
): number {
  const main = monthlyOnModel(plan.model, line, levers, hitRate);
  if (!plan.routed || plan.routedShare === 0) return main;
  const small = monthlyOnModel(plan.routed, line, levers, hitRate);
  return (1 - plan.routedShare) * main + plan.routedShare * small;
}

function routingFor(
  model: ModelPrice,
  line: WorkloadLine,
  opts: EngineOptions,
): { routed: ModelPrice | null; share: number } {
  const lower = tierBelow(model.tier);
  if (!lower) return { routed: null, share: 0 };
  const pool = MODELS.filter(
    (m) =>
      m.tier === lower &&
      (opts.allowProviderSwitch || m.provider === model.provider),
  );
  const pick = cheapest(pool, line);
  if (!pick || listCost(pick, line) >= listCost(model, line)) {
    return { routed: null, share: 0 };
  }
  return { routed: pick, share: opts.routingShares[line.taskType] };
}

function fullyOptimised(model: ModelPrice, line: WorkloadLine, opts: EngineOptions): number {
  const r =
    line.quality === "frontier" ? { routed: null, share: 0 } : routingFor(model, line, opts);
  const plan = { model, routed: r.routed, routedShare: r.share };
  return (
    planCost(plan, line, { caching: true, batch: true }, opts.cacheHitRate) *
    (1 - opts.commitmentDiscount)
  );
}

const money = (n: number) =>
  "$" + n.toLocaleString("en-US", { maximumFractionDigits: n < 100 ? 2 : 0 });

function explain(r: Omit<LineResult, "reason">): string {
  const biggest = [...r.steps]
    .filter((s) => s.lever !== "commitment")
    .sort((a, b) => b.saving - a.saving)[0];
  if (r.belowSuggestedTier) {
    return `${r.currentModel.name} is below the tier we would suggest for this task, so we kept it and did not look for a cheaper model.`;
  }
  if (!biggest || biggest.saving < 0.005) {
    return `${r.currentModel.name} is already the cheapest fit for this task, so only the Meterline commitment saves money here.`;
  }
  switch (biggest.lever) {
    case "downgrade":
      return `${r.recommendedModel.name} meets the quality bar for this task at a lower price than ${r.currentModel.name}, saving ${money(biggest.saving)} a month.`;
    case "routing":
      return `About ${Math.round(r.routedShare * 100)}% of these requests look simple enough for ${r.routedModel?.name}, saving ${money(biggest.saving)} a month.`;
    case "caching":
      return `${Math.round(r.line.repeatedPrefixShare * 100)}% of each prompt repeats, so caching it saves ${money(biggest.saving)} a month.`;
    case "batch":
      return `${Math.round(r.line.batchableShare * 100)}% of these requests can wait, so the batch API saves ${money(biggest.saving)} a month.`;
    default:
      return "";
  }
}

export function analyseLine(
  line: WorkloadLine,
  options: Partial<EngineOptions> = {},
): LineResult {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model ${line.modelId}`);

  const minTier = minimumTier(line.taskType, line.quality);
  const belowSuggestedTier = TIER_RANK[current.tier] < TIER_RANK[minTier];

  // 0. Today: list price, no caching, no batch.
  const none: LeverSet = { caching: false, batch: false };
  const c0 = planCost({ model: current, routed: null, routedShare: 0 }, line, none, 0);

  // 1. Right-size. Never pick a model that costs more than the current one.
  let model = current;
  if (!belowSuggestedTier) {
    const pick = cheapest(candidates(minTier, current, opts.allowProviderSwitch), line);
    if (pick && listCost(pick, line) < listCost(current, line)) model = pick;
  }
  const c1 = planCost({ model, routed: null, routedShare: 0 }, line, none, 0);

  // 2. Routing.
  // "Must stay frontier" means every request stays on a flagship model.
  const r =
    belowSuggestedTier || line.quality === "frontier"
      ? { routed: null, share: 0 }
      : routingFor(model, line, opts);
  const plan: Plan = { model, routed: r.routed, routedShare: r.share };
  const c2 = planCost(plan, line, none, 0);

  // 3. Caching. 4. Batch.
  const c3 = planCost(plan, line, { caching: true, batch: false }, opts.cacheHitRate);
  const c4 = planCost(plan, line, { caching: true, batch: true }, opts.cacheHitRate);

  // 5. Commitment.
  const c5 = c4 * (1 - opts.commitmentDiscount);

  const costs = [c0, c1, c2, c3, c4, c5];
  const steps: LineStep[] = LEVER_ORDER.map((lever, i) => ({
    lever,
    costAfter: costs[i + 1],
    saving: costs[i] - costs[i + 1],
  }));

  const pool = MODELS.filter(
    (m) => TIER_RANK[m.tier] >= TIER_RANK[belowSuggestedTier ? current.tier : minTier],
  );
  const topOptions = pool
    .map((m) => ({ model: m, monthlyCost: fullyOptimised(m, line, opts) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost || a.model.id.localeCompare(b.model.id))
    .slice(0, 3);

  const partial = {
    line,
    currentModel: current,
    recommendedModel: model,
    routedModel: r.routed,
    routedShare: r.share,
    currentCost: c0,
    optimisedCost: c5,
    costBeforeCommitment: c4,
    steps,
    topOptions,
    belowSuggestedTier,
  };
  return { ...partial, reason: explain(partial) };
}

export interface Analysis {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  savingMonthly: number;
  savingBeforeCommitment: number;
  byLever: Record<Lever, number>;
  /** True when the user's own changes would save under $50 or under 10%. */
  alreadyEfficient: boolean;
  /** True when the saving is big enough to pitch Meterline (over $1,000/mo). */
  meterlineFit: boolean;
  allowProviderSwitch: boolean;
}

export function analyse(
  lines: WorkloadLine[],
  options: Partial<EngineOptions> = {},
): Analysis {
  const results = lines.map((l) => analyseLine(l, options));
  const byLever = Object.fromEntries(LEVER_ORDER.map((l) => [l, 0])) as Record<Lever, number>;
  for (const r of results) for (const s of r.steps) byLever[s.lever] += s.saving;

  const currentMonthly = results.reduce((a, r) => a + r.currentCost, 0);
  const optimisedMonthly = results.reduce((a, r) => a + r.optimisedCost, 0);
  const beforeCommit = results.reduce((a, r) => a + r.costBeforeCommitment, 0);
  const savingBeforeCommitment = currentMonthly - beforeCommit;
  const savingMonthly = currentMonthly - optimisedMonthly;

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    savingMonthly,
    savingBeforeCommitment,
    byLever,
    alreadyEfficient:
      savingBeforeCommitment < 50 ||
      (currentMonthly > 0 && savingBeforeCommitment / currentMonthly < 0.1),
    meterlineFit: savingMonthly > 1000,
    allowProviderSwitch: options.allowProviderSwitch ?? DEFAULT_OPTIONS.allowProviderSwitch,
  };
}
