import { describe, expect, it } from "vitest";
import { analyse } from "./engine";
import { actionPlan, savingRange } from "./actions";
import type { WorkloadLine } from "./schema";

const line: WorkloadLine = {
  id: "line-1",
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 300_000,
  avgInputTokens: 3000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.2,
};

describe("action plan", () => {
  it("lists one step per lever that saves money, biggest first, and they add up to the total", () => {
    const a = analyse([line]);
    const plan = actionPlan(a);
    expect(plan.length).toBeGreaterThan(2);
    for (let i = 1; i < plan.length; i++) {
      expect(plan[i - 1].monthlySaving).toBeGreaterThanOrEqual(plan[i].monthlySaving);
    }
    const sum = plan.reduce((s, x) => s + x.monthlySaving, 0);
    expect(sum).toBeCloseTo(a.savingMonthly, 0);
  });

  it("gives no steps for a workload that is already lean", () => {
    const lean = { ...line, modelId: "gpt-6-luna", taskType: "classification" as const, quality: "cheapest" as const, repeatedPrefixShare: 0, batchableShare: 0, requestsPerMonth: 1000 };
    expect(actionPlan(analyse([lean]))).toEqual([]);
  });

  it("the cautious case never saves more than the expected case", () => {
    const r = savingRange([line], false);
    expect(r.low).toBeGreaterThan(0);
    expect(r.low).toBeLessThanOrEqual(r.expected);
  });
});
