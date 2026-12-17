import { LEVER_LABELS, LEVER_ORDER, analyse } from "@/lib/engine/engine";
import { newLine } from "@/lib/ui/storage";
import { getModel } from "@/lib/pricing/catalog";
import { compact, pct, usd } from "@/lib/ui/format";

/**
 * A worked example on the landing page, priced by the real engine at build
 * time. It uses the same workload the calculator starts with, so the numbers
 * on the receipt match what a visitor gets if they press Calculate unchanged.
 */
export function Receipt() {
  const line = newLine(1);
  const a = analyse([line]);
  const model = getModel(line.modelId);
  const levers = LEVER_ORDER.filter((l) => a.byLever[l] > 0.005);

  return (
    <figure
      aria-label="Example receipt for the starting workload"
      className="relative mx-auto w-full max-w-sm rotate-1 rounded-sm bg-white font-mono text-[13px] text-slate-800 shadow-2xl shadow-indigo-950/40"
    >
      <div className="px-6 pb-4 pt-6">
        <p className="text-center text-xs font-semibold tracking-[0.3em] text-slate-500">MONTHLY LLM BILL</p>
        <p className="mt-1 text-center text-[11px] text-slate-500">example workload, list prices</p>
        <div className="mt-4 border-t border-dashed border-slate-300 pt-3">
          <p className="font-semibold">{line.label}</p>
          <p className="text-slate-600">
            {model?.name} · {compact(line.requestsPerMonth)} req · {compact(line.avgInputTokens)} in / {line.avgOutputTokens} out
          </p>
        </div>
        <div className="mt-3 flex justify-between border-t border-dashed border-slate-300 pt-3 text-base font-bold">
          <span>Today</span>
          <span className="tabular-nums">{usd(a.currentMonthly)}</span>
        </div>
      </div>

      <div className="relative" aria-hidden="true">
        <div className="border-t-2 border-dashed border-rose-400" />
        <span className="absolute -top-3 left-3 bg-white px-1 text-base leading-none text-rose-500">✂</span>
      </div>

      <div className="px-6 pb-6 pt-4">
        <ul className="space-y-1.5">
          {levers.map((l) => (
            <li key={l} className="flex justify-between gap-4">
              <span className="text-slate-600">{LEVER_LABELS[l]}</span>
              <span className="shrink-0 tabular-nums text-rose-700">−{usd(a.byLever[l])}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-dashed border-slate-300 pt-3 text-base font-bold">
          <span>After trimming</span>
          <span className="tabular-nums">{usd(a.optimisedMonthly)}</span>
        </div>
        <p className="mt-3 rounded bg-emerald-50 px-3 py-2 text-center text-sm font-semibold text-emerald-800">
          {pct(a.currentMonthly > 0 ? a.savingMonthly / a.currentMonthly : 0)} less, {usd(a.savingMonthly * 12)} a year
        </p>
      </div>
      <div
        aria-hidden="true"
        className="h-3 w-full bg-[linear-gradient(135deg,transparent_50%,#fff_50%),linear-gradient(225deg,transparent_50%,#fff_50%)] bg-[length:12px_12px] [transform:scaleY(-1)]"
      />
    </figure>
  );
}
