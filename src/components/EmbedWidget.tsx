"use client";

import { useId, useMemo, useState } from "react";
import { analyse } from "@/lib/engine/engine";
import { TASK_LABELS, TASK_TYPES, type TaskType, type WorkloadLine } from "@/lib/engine/schema";
import { MODELS, PROVIDERS } from "@/lib/pricing/catalog";
import { encodeWorkload } from "@/lib/share/codec";
import { usd } from "@/lib/ui/format";

/** A small calculator a blogger can drop into a post with one script tag. */
export function EmbedWidget({ site }: { site: string }) {
  const id = useId();
  const [modelId, setModelId] = useState("gpt-6.3-astra");
  const [requests, setRequests] = useState(100_000);
  const [task, setTask] = useState<TaskType>("chat");

  const { a, link } = useMemo(() => {
    const line: WorkloadLine = {
      id: "embed-1",
      label: "",
      modelId,
      requestsPerMonth: Math.max(0, Math.min(Math.round(requests || 0), 1_000_000_000)),
      avgInputTokens: 2_000,
      avgOutputTokens: 400,
      taskType: task,
      quality: "good-enough",
      repeatedPrefixShare: 0.5,
      batchableShare: 0,
    };
    const w = { lines: [line], allowProviderSwitch: false };
    return { a: analyse(w.lines, w), link: `${site}/r?w=${encodeWorkload(w)}` };
  }, [modelId, requests, task, site]);

  const field = "mt-1 w-full rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900";
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 font-sans shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">TokenTrim · LLM bill check</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`${id}-m`} className="text-xs font-medium text-slate-700">Model</label>
          <select id={`${id}-m`} className={field} value={modelId} onChange={(e) => setModelId(e.target.value)}>
            {Object.values(PROVIDERS).map((p) => (
              <optgroup key={p.id} label={p.name}>
                {MODELS.filter((m) => m.provider === p.id).map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-r`} className="text-xs font-medium text-slate-700">Requests a month</label>
          <input id={`${id}-r`} type="number" min={0} step={1000} className={field} value={requests}
            onChange={(e) => setRequests(Number(e.target.value))} />
        </div>
        <div>
          <label htmlFor={`${id}-t`} className="text-xs font-medium text-slate-700">Task</label>
          <select id={`${id}-t`} className={field} value={task} onChange={(e) => setTask(e.target.value as TaskType)}>
            {TASK_TYPES.map((t) => <option key={t} value={t}>{TASK_LABELS[t]}</option>)}
          </select>
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-700" aria-live="polite">
        {a.savingMonthly >= 1 ? (
          <>About <strong className="text-2xl font-bold text-emerald-700">{usd(a.savingMonthly)}</strong> a month could come off a {usd(a.currentMonthly)} bill.</>
        ) : (
          <>This setup already looks lean at {usd(a.currentMonthly)} a month.</>
        )}
      </p>
      <p className="mt-1 text-xs text-slate-500">Assumes 2,000 input and 400 output tokens per request, half of it a repeated prompt.</p>
      <a href={link} target="_blank" rel="noopener" className="mt-3 inline-block rounded-md bg-indigo-700 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-800">
        See the full breakdown
      </a>
    </div>
  );
}
