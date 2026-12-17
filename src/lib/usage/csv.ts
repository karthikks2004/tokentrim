// Turns a usage CSV exported from a provider console into workload lines.
// This is plain parsing and arithmetic: no LLM is involved, so it works the
// same every time and costs nothing to run.
//
// Column names differ between providers and export versions, so each field is
// found by a list of known header names. Rows are grouped by model and summed.
// Anything the file does not say (task type, quality, batch share) is filled
// with a default and listed in `inferred`, exactly like the plain-English intake.

import { MODELS } from "../pricing/catalog";
import { WorkloadLineSchema, type WorkloadLine } from "../engine/schema";

export const MAX_CSV_BYTES = 2_000_000;
export const MAX_CSV_ROWS = 50_000;

const HEADERS = {
  model: ["model", "model_name", "model_id", "snapshot_id"],
  requests: ["num_model_requests", "requests", "request_count", "num_requests", "n_requests"],
  input: ["input_tokens", "prompt_tokens", "n_context_tokens_total", "input_tokens_total", "uncached_input_tokens"],
  cachedInput: ["input_cached_tokens", "cached_tokens", "cache_read_input_tokens", "cached_input_tokens"],
  cacheWrite: ["cache_creation_input_tokens", "cache_write_tokens"],
  output: ["output_tokens", "completion_tokens", "n_generated_tokens_total", "output_tokens_total"],
  date: ["start_time", "date", "timestamp", "bucket_start", "start_time_iso", "usage_date", "day"],
} as const;

export interface CsvLine {
  line: WorkloadLine;
  inferred: (keyof WorkloadLine)[];
}

export type CsvResult =
  | { ok: true; lines: CsvLine[]; skippedModels: string[]; days: number | null }
  | { ok: false; error: string };

/** Splits CSV text into rows, handling quoted fields with commas and "" escapes. */
export function splitCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== "")) rows.push(row);
  return rows;
}

const norm = (s: string) => s.toLowerCase().trim().replace(/[\s_.]+/g, "-");

// Longest ids first, so "gemini-3-5-flash-lite" wins over a shorter id it contains.
const MATCHERS = [...MODELS]
  .map((m) => ({ id: m.id, keys: [norm(m.id), norm(m.name)] }))
  .sort((a, b) => b.keys[0].length - a.keys[0].length);

/** Maps a console model name (often with a date suffix or vendor prefix) to a catalog id. */
export function matchModel(raw: string): string | null {
  const n = norm(raw);
  if (!n) return null;
  for (const m of MATCHERS) if (m.keys.some((k) => n.includes(k))) return m.id;
  return null;
}

function parseDay(v: string): number | null {
  const t = v.trim();
  if (!t) return null;
  if (/^\d{9,11}$/.test(t)) return Math.floor(Number(t) / 86_400); // unix seconds
  const ms = Date.parse(t);
  return Number.isNaN(ms) ? null : Math.floor(ms / 86_400_000);
}

const num = (v: string | undefined) => {
  const n = Number((v ?? "").replace(/[, ]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

export function parseUsageCsv(text: string): CsvResult {
  if (text.length > MAX_CSV_BYTES) return { ok: false, error: "That file is too large (2 MB at most)." };
  const rows = splitCsv(text);
  if (rows.length < 2) return { ok: false, error: "The file has no data rows." };
  if (rows.length - 1 > MAX_CSV_ROWS) return { ok: false, error: "That file has too many rows (50,000 at most)." };

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (names: readonly string[]) => header.findIndex((h) => names.includes(h));
  const c = {
    model: col(HEADERS.model),
    requests: col(HEADERS.requests),
    input: col(HEADERS.input),
    cachedInput: col(HEADERS.cachedInput),
    cacheWrite: col(HEADERS.cacheWrite),
    output: col(HEADERS.output),
    date: col(HEADERS.date),
  };
  if (c.model < 0 || c.input < 0 || c.output < 0) {
    return { ok: false, error: "Could not find model, input token and output token columns in this file." };
  }

  // Exports that name cache reads "cache_read_input_tokens" or the input column
  // "uncached_input_tokens" list the two apart; the others nest cache reads in input.
  const cachedIsSeparate =
    header[c.cachedInput] === "cache_read_input_tokens" || header[c.input] === "uncached_input_tokens";

  type Sum = { requests: number; input: number; cached: number; output: number };
  const byModel = new Map<string, Sum>();
  const skipped = new Set<string>();
  let minDay = Infinity;
  let maxDay = -Infinity;
  let sawRequests = false;

  for (const r of rows.slice(1)) {
    const raw = r[c.model] ?? "";
    const id = matchModel(raw);
    if (!id) {
      if (raw.trim()) skipped.add(raw.trim().slice(0, 60));
      continue;
    }
    const s = byModel.get(id) ?? { requests: 0, input: 0, cached: 0, output: 0 };
    const cached = c.cachedInput >= 0 ? num(r[c.cachedInput]) : 0;
    const written = c.cacheWrite >= 0 ? num(r[c.cacheWrite]) : 0;
    const base = num(r[c.input]);
    // Some exports count cache reads inside the input column, others in a
    // separate column. Add them up so `input` is always every prompt token.
    s.input += cachedIsSeparate ? base + cached + written : Math.max(base, cached) + written;
    s.cached += cached;
    s.output += num(r[c.output]);
    if (c.requests >= 0) {
      s.requests += num(r[c.requests]);
      sawRequests = true;
    }
    byModel.set(id, s);
    if (c.date >= 0) {
      const d = parseDay(r[c.date] ?? "");
      if (d !== null) {
        minDay = Math.min(minDay, d);
        maxDay = Math.max(maxDay, d);
      }
    }
  }

  if (byModel.size === 0) {
    return { ok: false, error: "None of the models in this file are in our price list yet." };
  }

  const days = Number.isFinite(minDay) ? maxDay - minDay + 1 : null;
  const toMonth = days ? 30 / days : 1;

  const lines: CsvLine[] = [];
  let i = 0;
  for (const [modelId, s] of byModel) {
    i++;
    const inferred: (keyof WorkloadLine)[] = ["taskType", "quality", "batchableShare"];
    if (!days) inferred.push("requestsPerMonth");
    let requests = s.requests;
    if (!sawRequests || requests === 0) {
      // No request counts: assume 2,000 input tokens per request and say so.
      requests = Math.max(1, Math.round(s.input / 2_000));
      inferred.push("requestsPerMonth", "avgInputTokens", "avgOutputTokens");
    }
    if (c.cachedInput < 0) inferred.push("repeatedPrefixShare");
    const candidate: WorkloadLine = {
      id: `csv-${i}`,
      label: `Imported: ${modelId}`.slice(0, 80),
      modelId,
      requestsPerMonth: Math.round(requests * toMonth),
      avgInputTokens: Math.round(s.input / requests),
      avgOutputTokens: Math.round(s.output / requests),
      taskType: "chat",
      quality: "good-enough",
      repeatedPrefixShare: c.cachedInput >= 0 && s.input > 0 ? Math.min(1, Math.round((s.cached / s.input) * 100) / 100) : 0.3,
      batchableShare: 0,
    };
    const checked = WorkloadLineSchema.safeParse(candidate);
    if (checked.success) lines.push({ line: checked.data, inferred: [...new Set(inferred)] });
  }
  if (lines.length === 0) return { ok: false, error: "The numbers in this file are out of range." };
  return { ok: true, lines: lines.slice(0, 20), skippedModels: [...skipped].slice(0, 10), days };
}
