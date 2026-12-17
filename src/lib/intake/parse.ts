// Validates what the model returned. The model's output is never trusted:
// every field is checked with Zod, unknown values become null, and every
// value we fill in ourselves is listed in `inferred` so the user can review it.

import { z } from "zod";
import { getModel } from "../pricing/catalog";
import {
  QUALITY_LEVELS,
  TASK_TYPES,
  WorkloadLineSchema,
  type WorkloadLine,
} from "../engine/schema";

const nullableNum = z.number().finite().nullable().catch(null);

const RawLine = z.object({
  label: z.string().max(80).catch("").default(""),
  modelId: z.string().nullable().catch(null).default(null),
  requestsPerMonth: nullableNum.default(null),
  avgInputTokens: nullableNum.default(null),
  avgOutputTokens: nullableNum.default(null),
  taskType: z.enum(TASK_TYPES).nullable().catch(null).default(null),
  quality: z.enum(QUALITY_LEVELS).nullable().catch(null).default(null),
  repeatedPrefixShare: nullableNum.default(null),
  batchableShare: nullableNum.default(null),
});

const RawIntake = z.object({ lines: z.array(RawLine).min(1).max(10) });

export interface IntakeLine {
  line: WorkloadLine;
  /** Fields we filled with a default because the text did not say. */
  inferred: (keyof WorkloadLine)[];
}

export type IntakeResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; error: string };

const DEFAULTS = {
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 100_000,
  avgInputTokens: 1_500,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.3,
  batchableShare: 0,
} as const;

function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object");
  return JSON.parse(text.slice(start, end + 1));
}

export function parseIntake(text: string): IntakeResult {
  let raw: unknown;
  try {
    raw = extractJson(text);
  } catch {
    return { ok: false, error: "The AI reply was not valid JSON." };
  }
  const parsed = RawIntake.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "The AI reply did not match the expected shape." };
  }

  const out: IntakeLine[] = [];
  parsed.data.lines.forEach((r, i) => {
    const inferred: (keyof WorkloadLine)[] = [];
    function pick<K extends keyof typeof DEFAULTS>(
      key: K,
      value: unknown,
      ok: (v: unknown) => boolean,
    ) {
      if (value !== null && value !== undefined && ok(value)) return value;
      inferred.push(key);
      return DEFAULTS[key];
    }
    const positive = (v: unknown) => typeof v === "number" && v >= 0;
    const fraction = (v: unknown) => typeof v === "number" && v >= 0 && v <= 1;

    const candidate = {
      id: `ai-${i + 1}`,
      label: r.label,
      modelId: pick("modelId", r.modelId, (v) => typeof v === "string" && !!getModel(v)),
      requestsPerMonth: Math.round(pick("requestsPerMonth", r.requestsPerMonth, positive) as number),
      avgInputTokens: pick("avgInputTokens", r.avgInputTokens, positive),
      avgOutputTokens: pick("avgOutputTokens", r.avgOutputTokens, positive),
      taskType: pick("taskType", r.taskType, () => true),
      quality: pick("quality", r.quality, () => true),
      repeatedPrefixShare: pick("repeatedPrefixShare", r.repeatedPrefixShare, fraction),
      batchableShare: pick("batchableShare", r.batchableShare, fraction),
    };
    const checked = WorkloadLineSchema.safeParse(candidate);
    if (checked.success) out.push({ line: checked.data, inferred });
  });

  if (out.length === 0) {
    return { ok: false, error: "No usable workload was found in the AI reply." };
  }
  return { ok: true, lines: out };
}
