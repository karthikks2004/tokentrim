"use client";

import { useId, useState } from "react";
import { MAX_CSV_BYTES, parseUsageCsv, type CsvLine } from "@/lib/usage/csv";

interface Props {
  onFilled: (lines: CsvLine[]) => void;
}

/** Reads a provider usage CSV in the browser. The file never leaves the device. */
export function UsageImport({ onFilled }: Props) {
  const id = useId();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_CSV_BYTES) return setMessage({ ok: false, text: "That file is too large (2 MB at most)." });
    const r = parseUsageCsv(await file.text());
    if (!r.ok) return setMessage({ ok: false, text: `${r.error} You can still fill in the form below.` });
    onFilled(r.lines);
    const span = r.days ? `${r.days} day${r.days === 1 ? "" : "s"} of usage, scaled to a month` : "assumed to cover one month";
    const skipped = r.skippedModels.length ? ` Skipped models we don't price yet: ${r.skippedModels.join(", ")}.` : "";
    setMessage({
      ok: true,
      text: `Filled ${r.lines.length} line${r.lines.length === 1 ? "" : "s"} from ${span}. Set the task type and quality for each.${skipped}`,
    });
  }

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/70 p-4 sm:p-5">
      <label htmlFor={id} className="block font-semibold text-slate-900">
        Or import a usage CSV
      </label>
      <p className="mt-1 text-sm text-slate-600">
        Export your usage from your provider&rsquo;s console and drop it here. It is read in your browser and never uploaded.
      </p>
      <input
        id={id}
        type="file"
        accept=".csv,text/csv"
        onChange={onFile}
        className="mt-3 block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-2 file:font-medium file:text-white hover:file:bg-slate-700"
      />
      {message && (
        <p className={`mt-2 text-sm ${message.ok ? "text-emerald-800" : "text-red-700"}`} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
    </div>
  );
}
