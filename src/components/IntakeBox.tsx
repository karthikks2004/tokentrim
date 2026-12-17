"use client";

import { useState } from "react";
import type { IntakeLine } from "@/lib/intake/parse";

interface Props {
  onFilled: (lines: IntakeLine[]) => void;
}

export function IntakeBox({ onFilled }: Props) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as { lines?: IntakeLine[]; error?: string };
      if (!res.ok || !data.lines) {
        setMessage(data.error ?? "That did not work. Please use the form below.");
        return;
      }
      onFilled(data.lines);
      const guessed = data.lines.some((l) => l.inferred.length > 0);
      setMessage(
        guessed
          ? "Filled in below. Fields marked \u201cguessed\u201d were not in your text, so please check them."
          : "Filled in below. Please check the numbers.",
      );
    } catch {
      setMessage("That did not work. Please use the form below.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mb-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <label htmlFor="intake" className="block font-semibold text-slate-900">
        Or describe it in plain English
      </label>
      <p className="mt-1 text-sm text-slate-600">
        For example: &ldquo;We run a support bot on GPT-6.3 Astra, about 10k chats a day, each with a 2k-token system prompt.&rdquo;
      </p>
      <textarea
        id="intake"
        className="mt-3 h-28 w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mt-3 flex items-center gap-4">
        <button
          type="button"
          onClick={run}
          disabled={busy || text.trim().length < 10}
          className="rounded-md bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {busy ? "Reading\u2026" : "Fill the form for me"}
        </button>
        <span className="text-xs text-slate-600">{text.length}/2000</span>
      </div>
      {message && (
        <p role="status" className="mt-3 text-sm text-slate-800">{message}</p>
      )}
    </div>
  );
}
