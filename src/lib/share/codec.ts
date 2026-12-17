// Share links carry the workload itself, not a database id. Nothing about the
// person is stored or sent: no email, no company, and no workload labels
// (a label like "Acme refunds bot" can name the company). The link holds
// only the numbers the engine needs.

import {
  QUALITY_LEVELS,
  TASK_TYPES,
  WorkloadLineSchema,
  type WorkloadLine,
} from "../engine/schema";

export const SHARE_VERSION = 1;
/** Longest encoded payload we accept, to keep URLs and parsing cheap. */
export const MAX_SHARE_LENGTH = 4000;

export interface SharedWorkload {
  lines: WorkloadLine[];
  allowProviderSwitch: boolean;
}

type Row = [string, number, number, number, number, number, number, number];

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeWorkload(w: SharedWorkload): string {
  const rows: Row[] = w.lines.map((l) => [
    l.modelId,
    l.requestsPerMonth,
    l.avgInputTokens,
    l.avgOutputTokens,
    TASK_TYPES.indexOf(l.taskType),
    QUALITY_LEVELS.indexOf(l.quality),
    Math.round(l.repeatedPrefixShare * 100),
    Math.round(l.batchableShare * 100),
  ]);
  return toBase64Url(JSON.stringify({ v: SHARE_VERSION, s: w.allowProviderSwitch ? 1 : 0, l: rows }));
}

/** Returns null for anything malformed. Every line is re-checked with the same schema as the form. */
export function decodeWorkload(encoded: string | undefined | null): SharedWorkload | null {
  if (!encoded || encoded.length > MAX_SHARE_LENGTH || !/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  try {
    const data = JSON.parse(fromBase64Url(encoded)) as { v?: unknown; s?: unknown; l?: unknown };
    if (data.v !== SHARE_VERSION || !Array.isArray(data.l) || data.l.length < 1 || data.l.length > 20) {
      return null;
    }
    const lines: WorkloadLine[] = [];
    for (const [i, row] of data.l.entries()) {
      if (!Array.isArray(row) || row.length !== 8) return null;
      const [modelId, req, inp, out, task, quality, prefix, batch] = row as unknown[];
      const parsed = WorkloadLineSchema.safeParse({
        id: `line-${i + 1}`,
        label: "",
        modelId,
        requestsPerMonth: req,
        avgInputTokens: inp,
        avgOutputTokens: out,
        taskType: typeof task === "number" ? TASK_TYPES[task] : undefined,
        quality: typeof quality === "number" ? QUALITY_LEVELS[quality] : undefined,
        repeatedPrefixShare: typeof prefix === "number" ? prefix / 100 : undefined,
        batchableShare: typeof batch === "number" ? batch / 100 : undefined,
      });
      if (!parsed.success) return null;
      lines.push(parsed.data);
    }
    return { lines, allowProviderSwitch: data.s === 1 };
  } catch {
    return null;
  }
}
