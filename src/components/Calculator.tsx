"use client";

import { useEffect, useState } from "react";
import { analyse, type Analysis } from "@/lib/engine/engine";
import { WorkloadLineSchema, type WorkloadLine } from "@/lib/engine/schema";
import { loadState, newLine, saveState } from "@/lib/ui/storage";
import { WorkloadForm } from "./WorkloadForm";
import { IntakeBox } from "./IntakeBox";
import { UsageImport } from "./UsageImport";
import { Results } from "./Results";
import { ShareLink } from "./ShareLink";
import { LeadCapture } from "./LeadCapture";
import { encodeWorkload } from "@/lib/share/codec";

export function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(() => [newLine(1)]);
  const [allowSwitch, setAllowSwitch] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analysed, setAnalysed] = useState<{ lines: WorkloadLine[]; allowProviderSwitch: boolean } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const saved = loadState();
    if (saved) {
      setLines(saved.lines);
      setAllowSwitch(saved.allowProviderSwitch);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveState({ lines, allowProviderSwitch: allowSwitch });
  }, [lines, allowSwitch, loaded]);

  function fill(filled: { line: WorkloadLine; inferred: (keyof WorkloadLine)[] }[]) {
    setLines(filled.map((f) => f.line));
    setInferred(Object.fromEntries(filled.map((f) => [f.line.id, f.inferred as string[]])));
    setAnalysis(null);
  }

  function submit() {
    const errs: Record<string, string> = {};
    for (const l of lines) {
      const r = WorkloadLineSchema.safeParse(l);
      if (!r.success) errs[l.id] = r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setAnalysis(null);
      return;
    }
    setAnalysis(analyse(lines, { allowProviderSwitch: allowSwitch }));
    setAnalysed({ lines, allowProviderSwitch: allowSwitch });
    requestAnimationFrame(() =>
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  return (
    <div className="space-y-10">
      <IntakeBox onFilled={fill} />
      <UsageImport onFilled={fill} />
      <WorkloadForm
        inferred={inferred}
        lines={lines}
        allowProviderSwitch={allowSwitch}
        errors={errors}
        onChange={setLines}
        onToggleSwitch={setAllowSwitch}
        onAdd={() => setLines((ls) => [...ls, newLine(ls.length + 1)])}
        onRemove={(id) => setLines((ls) => ls.filter((l) => l.id !== id))}
        onSubmit={submit}
      />
      <div id="results" aria-live="polite">
        {analysis && analysed && (
          <Results analysis={analysis}>
            <LeadCapture workload={encodeWorkload(analysed)} priceDrop={analysis.alreadyEfficient} />
            <ShareLink workload={analysed} />
          </Results>
        )}
      </div>
    </div>
  );
}
