"use client";

import { useState } from "react";
import { encodeWorkload, type SharedWorkload } from "@/lib/share/codec";

/** Copies a link that rebuilds this report. The link carries numbers only: no email, company or labels. */
export function ShareLink({ workload }: { workload: SharedWorkload }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const href = `/r?w=${encodeWorkload(workload)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).toString());
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <button
        type="button"
        onClick={copy}
        className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-300"
      >
        Copy share link
      </button>
      <a href={href} className="text-sm font-medium text-indigo-700 underline">Open shared view</a>
      <p className="w-full text-sm text-slate-600" aria-live="polite">
        {state === "copied"
          ? "Link copied. It holds your workload numbers only, not your email, company or workload names."
          : state === "failed"
            ? "Could not copy. Use the Open shared view link and copy the address."
            : "Send this to your team or CFO. It holds numbers only, not your email, company or workload names."}
      </p>
    </div>
  );
}
