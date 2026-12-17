import { describe, expect, it } from "vitest";
import { decodeWorkload, encodeWorkload } from "./codec";
import type { WorkloadLine } from "../engine/schema";

const line: WorkloadLine = {
  id: "line-1",
  label: "Acme Corp refunds bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 250_000,
  avgInputTokens: 3000,
  avgOutputTokens: 500,
  taskType: "rag",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0.25,
};

describe("share codec", () => {
  it("round-trips the numbers and drops the label", () => {
    const enc = encodeWorkload({ lines: [line], allowProviderSwitch: true });
    const dec = decodeWorkload(enc);
    expect(dec).not.toBeNull();
    expect(dec!.allowProviderSwitch).toBe(true);
    expect(dec!.lines[0]).toMatchObject({ ...line, label: "" });
    expect(enc).not.toMatch(/Acme/i);
  });

  it("rejects tampered or oversized input", () => {
    expect(decodeWorkload("not base64!")).toBeNull();
    expect(decodeWorkload("a".repeat(5000))).toBeNull();
    const bad = btoa(JSON.stringify({ v: 1, s: 0, l: [["no-such-model", 1, 1, 1, 0, 0, 0, 0]] }))
      .replace(/=+$/, "");
    expect(decodeWorkload(bad)).toBeNull();
    const neg = btoa(JSON.stringify({ v: 1, s: 0, l: [["gpt-6.3-astra", -5, 1, 1, 0, 0, 0, 0]] }))
      .replace(/=+$/, "");
    expect(decodeWorkload(neg)).toBeNull();
  });
});
