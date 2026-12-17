import { WorkloadLineSchema, type WorkloadLine } from "../engine/schema";

const KEY = "tokentrim:workload:v1";

export interface SavedState {
  lines: WorkloadLine[];
  allowProviderSwitch: boolean;
}

/** The first line gets a fixed id so the server and browser render the same HTML. */
export function newLine(n: number): WorkloadLine {
  const id = n === 1 ? "line-1" : `line-${n}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    label: n === 1 ? "Customer support chat" : "",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 100_000,
    avgInputTokens: 2_000,
    avgOutputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
  };
}

export function loadState(): SavedState | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { lines?: unknown[]; allowProviderSwitch?: unknown };
    const lines = (data.lines ?? [])
      .map((l) => WorkloadLineSchema.safeParse(l))
      .filter((r) => r.success)
      .map((r) => r.data);
    if (lines.length === 0) return null;
    return { lines, allowProviderSwitch: data.allowProviderSwitch === true };
  } catch {
    return null;
  }
}

export function saveState(state: SavedState): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the form still works, it just won't persist.
  }
}
