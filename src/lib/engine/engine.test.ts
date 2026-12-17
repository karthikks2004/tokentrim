import { describe, expect, it } from "vitest";
import { analyse, analyseLine, minimumTier, requestCost } from "./engine";
import { getModel } from "../pricing/catalog";
import { WorkloadLineSchema, type WorkloadLine } from "./schema";

function line(over: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: "l1",
    label: "",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 500,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0.3,
    ...over,
  };
}

describe("cost engine", () => {
  it("prices a plain request at list price", () => {
    const astra = getModel("gpt-6.3-astra")!;
    // 2,000 in x $8/M + 500 out x $40/M = $0.016 + $0.02
    const c = requestCost(astra, line(), { caching: false, batch: false }, 0.9);
    expect(c).toBeCloseTo(0.036, 10);
  });

  it("per-lever savings add up to the total saving (no double counting)", () => {
    const lines = [
      line(),
      line({ id: "l2", modelId: "gemini-4-carbon", taskType: "summarisation", batchableShare: 0.8 }),
      line({ id: "l3", modelId: "grok-4.7", taskType: "rag", repeatedPrefixShare: 0.9 }),
    ];
    const a = analyse(lines);
    const sum = Object.values(a.byLever).reduce((x, y) => x + y, 0);
    expect(sum).toBeCloseTo(a.savingMonthly, 8);
    for (const r of a.lines) {
      const s = r.steps.reduce((x, st) => x + st.saving, 0);
      expect(s).toBeCloseTo(r.currentCost - r.optimisedCost, 8);
      for (const st of r.steps) expect(st.saving).toBeGreaterThanOrEqual(-1e-9);
    }
  });

  it("never recommends a model that costs more than the current one", () => {
    const r = analyseLine(line({ modelId: "gpt-6-luna", quality: "cheapest" }));
    expect(r.recommendedModel.id).toBe("gpt-6-luna");
    expect(r.steps[0].saving).toBe(0);
  });

  it("keeps a flagship model when the quality bar is frontier", () => {
    const r = analyseLine(line({ quality: "frontier" }));
    expect(r.recommendedModel.tier).toBe("flagship");
    expect(r.routedShare).toBe(0);
  });

  it("does not right-size or route a model already below the suggested tier", () => {
    const r = analyseLine(line({ modelId: "gpt-6-luna", taskType: "code", quality: "frontier" }));
    expect(r.belowSuggestedTier).toBe(true);
    expect(r.recommendedModel.id).toBe("gpt-6-luna");
    expect(r.steps[0].saving + r.steps[1].saving).toBe(0);
  });

  it("gives no caching saving for a model with no cache price", () => {
    const r = analyseLine(line({ modelId: "ministral-14b", quality: "cheapest" }));
    const caching = r.steps.find((s) => s.lever === "caching")!;
    expect(caching.saving).toBe(0);
  });

  it("uses the cheaper of cache or batch when a provider does not stack them", () => {
    const carbon = getModel("gemini-4-carbon")!;
    const l = line({ repeatedPrefixShare: 0.9 });
    const cachedOnly = requestCost(carbon, l, { caching: true, batch: false }, 0.9);
    const both = requestCost(carbon, l, { caching: true, batch: true }, 0.9);
    const batchOnly = requestCost(carbon, l, { caching: false, batch: true }, 0.9);
    expect(both).toBeCloseTo(Math.min(cachedOnly, batchOnly), 10);
  });

  it("stacks cache and batch when the provider allows it", () => {
    const astra = getModel("gpt-6.3-astra")!;
    const l = line({ repeatedPrefixShare: 0.9 });
    const cachedOnly = requestCost(astra, l, { caching: true, batch: false }, 0.9);
    const both = requestCost(astra, l, { caching: true, batch: true }, 0.9);
    expect(both).toBeCloseTo(cachedOnly * 0.5, 10);
  });

  it("flags a small, already-tight workload as efficient", () => {
    const a = analyse([
      line({ modelId: "gpt-6-luna", quality: "cheapest", requestsPerMonth: 1_000, repeatedPrefixShare: 0, batchableShare: 0 }),
    ]);
    expect(a.alreadyEfficient).toBe(true);
    expect(a.meterlineFit).toBe(false);
  });

  it("flags a large flagship workload as a Meterline fit", () => {
    const a = analyse([line({ requestsPerMonth: 1_000_000 })]);
    expect(a.savingMonthly).toBeGreaterThan(1000);
    expect(a.meterlineFit).toBe(true);
    expect(a.alreadyEfficient).toBe(false);
  });

  it("returns at most three options, cheapest first", () => {
    const r = analyseLine(line());
    expect(r.topOptions.length).toBe(3);
    const costs = r.topOptions.map((o) => o.monthlyCost);
    expect([...costs].sort((x, y) => x - y)).toEqual(costs);
  });

  it("maps task and quality to the minimum tier", () => {
    expect(minimumTier("code", "cheapest")).toBe("mid");
    expect(minimumTier("classification", "good-enough")).toBe("small");
    expect(minimumTier("chat", "good-enough")).toBe("mid");
    expect(minimumTier("summarisation", "frontier")).toBe("flagship");
  });
});

describe("workload validation", () => {
  it("rejects shares outside 0 to 1 and unknown models", () => {
    expect(WorkloadLineSchema.safeParse(line({ repeatedPrefixShare: 1.5 })).success).toBe(false);
    expect(WorkloadLineSchema.safeParse(line({ modelId: "not-a-model" })).success).toBe(false);
    expect(WorkloadLineSchema.safeParse(line()).success).toBe(true);
  });
});
