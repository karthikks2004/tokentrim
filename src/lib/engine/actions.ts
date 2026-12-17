// Turns the engine's numbers into a short to-do list: what to change, in
// which order, and roughly what each step is worth. Most cost tools stop at
// "you could save X"; this says how.

import { PROVIDERS, type ProviderId } from "../pricing/catalog";
import { DEFAULT_OPTIONS, analyse, type Analysis, type EngineOptions, type Lever } from "./engine";
import type { WorkloadLine } from "./schema";

export interface Action {
  lever: Lever;
  title: string;
  detail: string;
  monthlySaving: number;
  /** Rough effort so a team can pick quick wins first. */
  effort: "minutes" | "a day" | "a week" | "a call";
  docsUrl?: string;
}

const CACHE_HOW: Partial<Record<ProviderId, string>> = {
  openai: "OpenAI caches long prompts automatically. Put the fixed text (system prompt, examples, documents) first and the changing part last so the cache matches.",
  anthropic: "Add a cache_control breakpoint at the end of the fixed part of the prompt (system prompt, tools, documents). Keep that part byte-for-byte the same between calls.",
  google: "Put the fixed text first so implicit caching can match it, or create an explicit cache for large shared documents.",
};

const EFFORT_ORDER = { minutes: 0, "a day": 1, "a week": 2, "a call": 3 } as const;

export function actionPlan(a: Analysis): Action[] {
  const actions: Action[] = [];
  for (const [i, r] of a.lines.entries()) {
    const name = r.line.label || `Workload ${i + 1}`;
    const provider = PROVIDERS[r.recommendedModel.provider];
    for (const s of r.steps) {
      if (s.saving < 1) continue;
      switch (s.lever) {
        case "downgrade":
          actions.push({
            lever: s.lever,
            title: `${name}: switch ${r.currentModel.name} to ${r.recommendedModel.name}`,
            detail: "Change the model id, then run 50 to 100 of your real requests through both models and compare the answers before moving all traffic.",
            monthlySaving: s.saving,
            effort: "a day",
            docsUrl: provider.sourceUrl,
          });
          break;
        case "routing":
          actions.push({
            lever: s.lever,
            title: `${name}: send the easy ${Math.round(r.routedShare * 100)}% to ${r.routedModel?.name}`,
            detail: "Add a cheap first check (prompt length, a keyword rule or a small classifier) that sends simple requests to the smaller model. Start with 10% of traffic and widen it while quality holds.",
            monthlySaving: s.saving,
            effort: "a week",
          });
          break;
        case "caching":
          actions.push({
            lever: s.lever,
            title: `${name}: cache the repeated ${Math.round(r.line.repeatedPrefixShare * 100)}% of each prompt`,
            detail: CACHE_HOW[provider.id] ?? `Keep the fixed text at the start of every prompt so ${provider.name}'s prompt cache can match it.`,
            monthlySaving: s.saving,
            effort: "minutes",
            docsUrl: provider.sourceUrl,
          });
          break;
        case "batch":
          actions.push({
            lever: s.lever,
            title: `${name}: move the ${Math.round(r.line.batchableShare * 100)}% that can wait to the batch API`,
            detail: "Send jobs that can wait up to a day (reports, evaluations, backfills, nightly tagging) as a batch instead of one call at a time.",
            monthlySaving: s.saving,
            effort: "a day",
            docsUrl: provider.sourceUrl,
          });
          break;
        case "commitment":
          break;
      }
    }
  }
  if (a.meterlineFit && a.byLever.commitment >= 1) {
    actions.push({
      lever: "commitment",
      title: "Talk to Meterline about committed capacity",
      detail: "A flat 20% off the bill that is left after the steps above, and help setting up routing and caching.",
      monthlySaving: a.byLever.commitment,
      effort: "a call",
    });
  }
  // Biggest saving first; on a tie, the quicker job first.
  return actions.sort(
    (x, y) => y.monthlySaving - x.monthlySaving || EFFORT_ORDER[x.effort] - EFFORT_ORDER[y.effort],
  );
}

/** A cautious case for the same workload: fewer cache hits and half the routing. */
export const CAUTIOUS_OPTIONS: Partial<EngineOptions> = {
  cacheHitRate: 0.6,
  routingShares: Object.fromEntries(
    Object.entries(DEFAULT_OPTIONS.routingShares).map(([k, v]) => [k, v / 2]),
  ) as EngineOptions["routingShares"],
};

/** Saving range: the cautious case and the expected case. */
export function savingRange(lines: WorkloadLine[], allowProviderSwitch: boolean): { low: number; expected: number } {
  const expected = analyse(lines, { allowProviderSwitch }).savingMonthly;
  const low = analyse(lines, { allowProviderSwitch, ...CAUTIOUS_OPTIONS }).savingMonthly;
  return { low: Math.min(low, expected), expected };
}
