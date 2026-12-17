import { describe, expect, it } from "vitest";
import { LeadSchema } from "./schema";

const base = { email: "Ana@Example.com ", kind: "report", consent: true, workload: "abc" };

describe("lead form schema", () => {
  it("normalises the email and defaults the optional fields", () => {
    const r = LeadSchema.parse(base);
    expect(r.email).toBe("ana@example.com");
    expect(r.company).toBe("");
  });

  it("rejects missing consent, bad email and oversized fields", () => {
    expect(LeadSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(LeadSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
    expect(LeadSchema.safeParse({ ...base, company: "x".repeat(101) }).success).toBe(false);
    expect(LeadSchema.safeParse({ ...base, workload: "x".repeat(4001) }).success).toBe(false);
  });
});
