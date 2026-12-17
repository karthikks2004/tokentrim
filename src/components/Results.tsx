import { LEVER_LABELS, LEVER_ORDER, type Analysis } from "@/lib/engine/engine";
import { PROVIDERS } from "@/lib/pricing/catalog";
import { pct, usd } from "@/lib/ui/format";
import { savingRange } from "@/lib/engine/actions";
import { ActionPlan } from "./ActionPlan";

interface Props {
  analysis: Analysis;
  /** Shown under the headline: the email capture form, or nothing on a shared page. */
  children?: React.ReactNode;
}

export function Results({ analysis: a, children }: Props) {
  const share = a.currentMonthly > 0 ? a.savingMonthly / a.currentMonthly : 0;
  const maxLever = Math.max(...LEVER_ORDER.map((l) => a.byLever[l]), 1);
  const range = savingRange(a.lines.map((r) => r.line), a.allowProviderSwitch);

  return (
    <section aria-labelledby="results-heading" className="space-y-8">
      <div className="rounded-xl bg-indigo-950 p-6 text-white sm:p-8">
        <h2 id="results-heading" className="text-lg font-medium text-indigo-100">Your estimated monthly bill</h2>
        <dl className="mt-4 grid gap-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-indigo-200">Today</dt>
            <dd className="text-3xl font-bold">{usd(a.currentMonthly)}</dd>
          </div>
          <div>
            <dt className="text-sm text-indigo-200">After changes</dt>
            <dd className="text-3xl font-bold">{usd(a.optimisedMonthly)}</dd>
          </div>
          <div>
            <dt className="text-sm text-indigo-200">You could save</dt>
            <dd className="text-3xl font-bold text-emerald-300">
              {usd(a.savingMonthly)} <span className="text-lg font-medium">({pct(share)})</span>
            </dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-indigo-100">
          That is {usd(a.savingMonthly * 12)} a year. Without Meterline, the changes you can make yourself save {usd(a.savingBeforeCommitment)} a month.
          {range.low < range.expected - 0.5 && (
            <> If your cache hits less often and fewer requests are simple, expect at least {usd(range.low)} a month.</>
          )}
        </p>
      </div>

      {a.alreadyEfficient ? (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-6">
          <h3 className="text-lg font-semibold text-emerald-900">You are already running lean</h3>
          <p className="mt-2 text-emerald-900">
            The changes you can make yourself would save under $50 a month or under 10% of the bill. That is not worth an engineer&apos;s week. Prices drop often, though: leave your email and we will tell you when a cheaper option fits your workload.
          </p>
        </div>
      ) : a.meterlineFit ? (
        <div className="rounded-xl border border-indigo-300 bg-indigo-50 p-6">
          <h3 className="text-lg font-semibold text-indigo-950">Meterline can do this for you</h3>
          <p className="mt-2 text-indigo-950">
            At over $1,000 a month in savings, Meterline&apos;s committed capacity adds a flat 20% off on top of everything above, and our team sets up the routing and caching with you.
          </p>
        </div>
      ) : null}

      {children}

      <ActionPlan analysis={a} />

      <div>
        <h3 className="text-lg font-semibold text-slate-900">Where the savings come from</h3>
        <p className="mt-1 text-sm text-slate-600">
          Applied in this order. Each lever is measured on what the levers before it left, so nothing is counted twice.
        </p>
        <ol className="mt-4 space-y-3">
          {LEVER_ORDER.map((l, i) => (
            <li key={l}>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-800">{i + 1}. {LEVER_LABELS[l]}</span>
                <span className="tabular-nums text-slate-800">{usd(a.byLever[l])}/mo</span>
              </div>
              <div className="mt-1 h-3 rounded-full bg-slate-100" aria-hidden="true">
                <div className="h-3 rounded-full bg-indigo-600" style={{ width: `${(a.byLever[l] / maxLever) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Each workload</h3>
        {a.lines.map((r, i) => (
          <article key={r.line.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h4 className="font-semibold text-slate-900">{r.line.label || `Workload ${i + 1}`}</h4>
            <p className="mt-1 text-slate-700">{r.reason}</p>
            <p className="mt-2 text-sm text-slate-700">
              {usd(r.currentCost)} → <strong>{usd(r.optimisedCost)}</strong> a month on {r.recommendedModel.name}
              {r.routedModel && r.routedShare > 0 ? `, with ${pct(r.routedShare)} routed to ${r.routedModel.name}` : ""}.
            </p>
            <h5 className="mt-4 text-sm font-medium text-slate-800">Cheapest options that meet your quality bar, all providers</h5>
            <ol className="mt-2 space-y-1 text-sm">
              {r.topOptions.map((o, k) => (
                <li key={o.model.id} className="flex justify-between gap-4">
                  <span className="text-slate-700">{k + 1}. {o.model.name} <span className="text-slate-500">({PROVIDERS[o.model.provider].name})</span></span>
                  <span className="tabular-nums text-slate-800">{usd(o.monthlyCost)}/mo</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-600">
        Estimates use official list prices checked 17 Dec 2026, a 90% cache hit rate on repeated prompt text, and an assumed share of simple requests per task type. Real bills vary.
      </p>
    </section>
  );
}
