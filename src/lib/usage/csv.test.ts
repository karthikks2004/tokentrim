import { describe, expect, it } from "vitest";
import { matchModel, parseUsageCsv, splitCsv } from "./csv";

describe("usage CSV import", () => {
  it("splits quoted cells with commas and escaped quotes", () => {
    expect(splitCsv('a,"b,c","d ""e"""\r\n1,2,3\n')).toEqual([
      ["a", "b,c", 'd "e"'],
      ["1", "2", "3"],
    ]);
  });

  it("matches console model names with dates and prefixes to catalog ids", () => {
    expect(matchModel("gpt-6.3-astra-2026-10-01")).toBe("gpt-6.3-astra");
    expect(matchModel("vendor-opus-5-5-20261101")).toBe("opus-5.5");
    expect(matchModel("gemini-3.5-flash-lite")).toBe("gemini-3.5-flash-lite");
    expect(matchModel("some-unknown-model")).toBeNull();
  });

  it("sums rows per model, scales to 30 days and reads the cached share", () => {
    const csv = [
      "start_time,model,num_model_requests,input_tokens,input_cached_tokens,output_tokens",
      "2026-12-01,gpt-6.3-astra-2026-10-01,1000,2000000,1000000,400000",
      "2026-12-15,gpt-6.3-astra-2026-10-01,1000,2000000,1000000,400000",
      "2026-12-15,mystery-model,5,10,0,10",
    ].join("\n");
    const r = parseUsageCsv(csv);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.days).toBe(15);
    expect(r.skippedModels).toEqual(["mystery-model"]);
    const l = r.lines[0].line;
    expect(l.modelId).toBe("gpt-6.3-astra");
    expect(l.requestsPerMonth).toBe(4000); // 2,000 requests in 15 days -> 4,000 in 30
    expect(l.avgInputTokens).toBe(2000);
    expect(l.avgOutputTokens).toBe(400);
    expect(l.repeatedPrefixShare).toBe(0.5);
    expect(r.lines[0].inferred).toContain("taskType");
  });

  it("adds cache reads to input when the export lists them separately", () => {
    const csv = "date,model,requests,input_tokens,cache_read_input_tokens,output_tokens\n2026-12-01,sonnet-5.5,100,50000,150000,20000";
    const r = parseUsageCsv(csv);
    expect(r.ok && r.lines[0].line.avgInputTokens).toBe(2000);
    expect(r.ok && r.lines[0].line.repeatedPrefixShare).toBe(0.75);
  });

  it("refuses files without the needed columns", () => {
    expect(parseUsageCsv("foo,bar\n1,2").ok).toBe(false);
  });
});
