"use client";

import { useId, useState } from "react";

interface Props {
  workload: string;
  /** Lean workloads get the price-drop list instead of a report email. */
  priceDrop: boolean;
}

export function LeadCapture({ workload, priceDrop }: Props) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<{ kind: "idle" | "busy" | "done" | "error"; msg?: string }>({ kind: "idle" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "busy" });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, role, spendBand, consent, website, workload, kind: priceDrop ? "price-drop" : "report" }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; emailed?: boolean };
      if (!data.ok) return setState({ kind: "error", msg: data.error ?? "Please try again." });
      setState({
        kind: "done",
        msg: priceDrop
          ? "You're on the list. We'll only write when a price drop changes your numbers."
          : data.emailed === false
            ? "Saved. The email could not go out just now, but your share link below still works."
            : "Sent. Check your inbox for the report.",
      });
    } catch {
      setState({ kind: "error", msg: "No connection. Please try again." });
    }
  }

  if (state.kind === "done") {
    return <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-emerald-900" role="status">{state.msg}</p>;
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="text-lg font-semibold text-slate-900">
        {priceDrop ? "Tell me when prices drop" : "Email me this report"}
      </h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-email`} className="block text-sm font-medium text-slate-800">Work email</label>
          <input id={`${id}-email`} type="email" required maxLength={254} autoComplete="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
        </div>
        <div>
          <label htmlFor={`${id}-company`} className="block text-sm font-medium text-slate-800">Company (optional)</label>
          <input id={`${id}-company`} type="text" maxLength={100} autoComplete="organization" value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
        </div>
        <div>
          <label htmlFor={`${id}-role`} className="block text-sm font-medium text-slate-800">Role (optional)</label>
          <input id={`${id}-role`} type="text" maxLength={80} autoComplete="organization-title" value={role}
            onChange={(e) => setRole(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
        </div>
        <div>
          <label htmlFor={`${id}-spend`} className="block text-sm font-medium text-slate-800">Monthly LLM spend (optional)</label>
          <select id={`${id}-spend`} value={spendBand} onChange={(e) => setSpendBand(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900">
            <option value="">Prefer not to say</option>
            <option value="under-1k">Under $1k</option>
            <option value="1k-10k">$1k to $10k</option>
            <option value="10k-50k">$10k to $50k</option>
            <option value="50k-plus">Over $50k</option>
          </select>
        </div>
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4" />
        <span>Email me about this report. No spam, no sharing, and I can ask to be deleted any time.</span>
      </label>
      <button type="submit" disabled={state.kind === "busy"}
        className="rounded-lg bg-indigo-700 px-5 py-2.5 font-semibold text-white hover:bg-indigo-800 disabled:opacity-60 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300">
        {state.kind === "busy" ? "Sending…" : priceDrop ? "Join the list" : "Send it"}
      </button>
      {state.kind === "error" && <p className="text-sm text-red-700" role="alert">{state.msg}</p>}
    </form>
  );
}
