"use client";

import { MODELS, PROVIDERS, type ProviderId } from "@/lib/pricing/catalog";
import {
  QUALITY_LABELS,
  QUALITY_LEVELS,
  TASK_LABELS,
  TASK_TYPES,
  type WorkloadLine,
} from "@/lib/engine/schema";

const providerIds = Object.keys(PROVIDERS) as ProviderId[];

interface Props {
  lines: WorkloadLine[];
  allowProviderSwitch: boolean;
  errors: Record<string, string>;
  inferred: Record<string, string[]>;
  onChange: (lines: WorkloadLine[]) => void;
  onToggleSwitch: (value: boolean) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onSubmit: () => void;
}

const field = "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200";
const label = "block text-sm font-medium text-slate-700";

function Guess({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">guessed</span>
  );
}

export function WorkloadForm(props: Props) {
  const { lines, errors } = props;

  function update(id: string, patch: Partial<WorkloadLine>) {
    props.onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function num(v: string): number {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        props.onSubmit();
      }}
      noValidate
    >
      {lines.map((l, i) => {
        const p = `${l.id}-`;
        const g = (k: string) => (props.inferred[l.id] ?? []).includes(k);
        return (
          <fieldset key={l.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <legend className="px-1 text-base font-semibold text-slate-900">
              Workload {i + 1}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={label} htmlFor={p + "label"}>What is it for? (optional)</label>
                <input id={p + "label"} className={field} maxLength={80} value={l.label}
                  onChange={(e) => update(l.id, { label: e.target.value })} />
              </div>
              <div>
                <label className={label} htmlFor={p + "model"}>Model you use today<Guess show={g("modelId")} /></label>
                <select id={p + "model"} className={field} value={l.modelId}
                  onChange={(e) => update(l.id, { modelId: e.target.value })}>
                  {providerIds.map((pid) => (
                    <optgroup key={pid} label={PROVIDERS[pid].name}>
                      {MODELS.filter((m) => m.provider === pid).map((m) => (
                        <option key={m.id} value={m.id}>{m.name} ({m.tier})</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label className={label} htmlFor={p + "req"}>Requests per month<Guess show={g("requestsPerMonth")} /></label>
                <input id={p + "req"} className={field} type="number" inputMode="numeric" min={0} step={1000}
                  value={l.requestsPerMonth}
                  onChange={(e) => update(l.id, { requestsPerMonth: Math.round(num(e.target.value)) })} />
              </div>
              <div>
                <label className={label} htmlFor={p + "in"}>Average input tokens per request<Guess show={g("avgInputTokens")} /></label>
                <input id={p + "in"} className={field} type="number" inputMode="numeric" min={0}
                  value={l.avgInputTokens}
                  onChange={(e) => update(l.id, { avgInputTokens: num(e.target.value) })} />
              </div>
              <div>
                <label className={label} htmlFor={p + "out"}>Average output tokens per request<Guess show={g("avgOutputTokens")} /></label>
                <input id={p + "out"} className={field} type="number" inputMode="numeric" min={0}
                  value={l.avgOutputTokens}
                  onChange={(e) => update(l.id, { avgOutputTokens: num(e.target.value) })} />
              </div>
              <div>
                <label className={label} htmlFor={p + "task"}>Task type<Guess show={g("taskType")} /></label>
                <select id={p + "task"} className={field} value={l.taskType}
                  onChange={(e) => update(l.id, { taskType: e.target.value as WorkloadLine["taskType"] })}>
                  {TASK_TYPES.map((t) => <option key={t} value={t}>{TASK_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label className={label} htmlFor={p + "quality"}>Quality you need<Guess show={g("quality")} /></label>
                <select id={p + "quality"} className={field} value={l.quality}
                  onChange={(e) => update(l.id, { quality: e.target.value as WorkloadLine["quality"] })}>
                  {QUALITY_LEVELS.map((q) => <option key={q} value={q}>{QUALITY_LABELS[q]}</option>)}
                </select>
              </div>
              <div>
                <label className={label} htmlFor={p + "prefix"}>
                  Share of each prompt that repeats: {Math.round(l.repeatedPrefixShare * 100)}%<Guess show={g("repeatedPrefixShare")} />
                </label>
                <input id={p + "prefix"} className="mt-3 w-full accent-indigo-600" type="range" min={0} max={100} step={5}
                  value={Math.round(l.repeatedPrefixShare * 100)}
                  onChange={(e) => update(l.id, { repeatedPrefixShare: num(e.target.value) / 100 })} />
                <p className="mt-1 text-xs text-slate-600">System prompt, instructions or documents sent every time.</p>
              </div>
              <div>
                <label className={label} htmlFor={p + "batch"}>
                  Share of requests that can wait hours: {Math.round(l.batchableShare * 100)}%<Guess show={g("batchableShare")} />
                </label>
                <input id={p + "batch"} className="mt-3 w-full accent-indigo-600" type="range" min={0} max={100} step={5}
                  value={Math.round(l.batchableShare * 100)}
                  onChange={(e) => update(l.id, { batchableShare: num(e.target.value) / 100 })} />
                <p className="mt-1 text-xs text-slate-600">Reports, back-fills, nightly jobs: anything not shown to a user right away.</p>
              </div>
            </div>
            {errors[l.id] && (
              <p role="alert" className="mt-3 text-sm text-red-700">{errors[l.id]}</p>
            )}
            {lines.length > 1 && (
              <button type="button" onClick={() => props.onRemove(l.id)}
                className="mt-4 text-sm font-medium text-slate-700 underline underline-offset-2 hover:text-red-700">
                Remove workload {i + 1}
              </button>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={props.onAdd} disabled={lines.length >= 20}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50">
          Add another workload
        </button>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={props.allowProviderSwitch}
            onChange={(e) => props.onToggleSwitch(e.target.checked)} />
          Open to switching provider
        </label>
      </div>

      <button type="submit"
        className="w-full rounded-md bg-indigo-700 px-4 py-3 text-lg font-semibold text-white hover:bg-indigo-800 focus:outline-none focus:ring-4 focus:ring-indigo-300">
        Show my savings
      </button>
    </form>
  );
}
