import "server-only";

// Abuse guards for the routes that cost money. The counters live in memory,
// which is enough for one server instance; the production deploy moves them
// to the database (see ARCHITECTURE.md).

const WINDOW_MS = 60 * 60 * 1000;

const hits = new Map<string, number[]>();

/** True when this key may make another request in the current hour. */
export function allowRequest(key: string, perHour: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= perHour) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

let spendDay = "";
let spendUsd = 0;

function today(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

/** True while today's LLM spend is under the cap. */
export function underDailyCap(capUsd: number, now = Date.now()): boolean {
  if (today(now) !== spendDay) {
    spendDay = today(now);
    spendUsd = 0;
  }
  return spendUsd < capUsd;
}

export function recordSpend(usd: number, now = Date.now()): void {
  if (today(now) !== spendDay) {
    spendDay = today(now);
    spendUsd = 0;
  }
  spendUsd += usd;
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  return (fwd?.split(",")[0] ?? headers.get("x-real-ip") ?? "unknown").trim();
}
