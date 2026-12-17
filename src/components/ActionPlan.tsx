import { actionPlan } from "@/lib/engine/actions";
import type { Analysis } from "@/lib/engine/engine";
import { usd } from "@/lib/ui/format";

const EFFORT_LABEL = { minutes: "Minutes", "a day": "About a day", "a week": "About a week", "a call": "One call" } as const;

export function ActionPlan({ analysis }: { analysis: Analysis }) {
  const steps = actionPlan(analysis);
  if (steps.length === 0) return null;
  return (
    <div>
      <h3 className="text-lg font-semibold text-slate-900">Your action plan</h3>
      <p className="mt-1 text-sm text-slate-600">Biggest saving first. Each step says what to change and roughly how long it takes.</p>
      <ol className="mt-4 space-y-3">
        {steps.map((s, i) => (
          <li key={`${s.lever}-${i}`} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-semibold text-slate-900">{i + 1}. {s.title}</span>
              <span className="tabular-nums font-semibold text-emerald-800">{usd(s.monthlySaving)}/mo</span>
            </div>
            <p className="mt-1 text-sm text-slate-700">{s.detail}</p>
            <p className="mt-2 text-xs text-slate-600">
              Effort: {EFFORT_LABEL[s.effort]}
              {s.docsUrl && (
                <>
                  {" · "}
                  <a href={s.docsUrl} className="text-indigo-700 underline" rel="noopener noreferrer" target="_blank">Provider pricing page</a>
                </>
              )}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
