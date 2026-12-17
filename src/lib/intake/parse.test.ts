import { describe, expect, it } from "vitest";
import { parseIntake } from "./parse";

describe("LLM intake validation", () => {
  it("accepts a valid reply and marks nothing as inferred", () => {
    const r = parseIntake(JSON.stringify({
      lines: [{
        label: "Support bot", modelId: "gpt-6.3-astra", requestsPerMonth: 300000,
        avgInputTokens: 2500, avgOutputTokens: 300, taskType: "chat", quality: "good-enough",
        repeatedPrefixShare: 0.6, batchableShare: 0,
      }],
    }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].line.modelId).toBe("gpt-6.3-astra");
      expect(r.lines[0].inferred).toEqual([]);
    }
  });

  it("fills missing or bad fields with defaults and lists them as inferred", () => {
    const r = parseIntake('Here you go: {"lines":[{"label":"Tagging","modelId":"gpt-99","requestsPerMonth":-5,"taskType":"classification","repeatedPrefixShare":7}]}');
    expect(r.ok).toBe(true);
    if (r.ok) {
      const l = r.lines[0];
      expect(l.line.taskType).toBe("classification");
      expect(l.inferred).toEqual(expect.arrayContaining(["modelId", "requestsPerMonth", "repeatedPrefixShare", "quality"]));
      expect(l.inferred).not.toContain("taskType");
      expect(l.line.repeatedPrefixShare).toBeLessThanOrEqual(1);
    }
  });

  it("rejects replies that are not JSON or have no lines", () => {
    expect(parseIntake("Sorry, I cannot help with that.").ok).toBe(false);
    expect(parseIntake('{"lines":[]}').ok).toBe(false);
    expect(parseIntake('{"lines": "drop table"}').ok).toBe(false);
  });

  it("drops unknown enum values instead of trusting them", () => {
    const r = parseIntake('{"lines":[{"taskType":"hacking","quality":"best"}]}');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].inferred).toEqual(expect.arrayContaining(["taskType", "quality"]));
  });
});
