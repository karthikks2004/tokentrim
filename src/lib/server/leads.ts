import "server-only";
import type { Analysis } from "../engine/engine";
import { usd } from "../ui/format";

// Leads go to a Supabase Postgres table through its REST API, using the
// server-only secret key (SUPABASE_SECRET_KEY, set by Supabase's Vercel
// integration) or the older SUPABASE_SERVICE_ROLE_KEY. Row-level security is on with no
// policies, so the public anon key can never read the table.

export interface StoredLead {
  email: string;
  company: string;
  role: string;
  spend_band: string;
  kind: "report" | "price-drop";
  workload: string;
  monthly_spend: number;
  monthly_saving: number;
}

export async function saveLead(lead: StoredLead): Promise<"saved" | "off" | "failed"> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return "off";
  // New-style secret keys (sb_secret_...) go in the apikey header only; the
  // older JWT service-role key also needs to be the bearer token.
  const auth: Record<string, string> = key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };
  try {
    const res = await fetch(`${url.replace(/\/+$/, "")}/rest/v1/leads`, {
      method: "POST",
      headers: {
        apikey: key,
        ...auth,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "saved" : "failed";
  } catch {
    return "failed";
  }
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function reportEmail(a: Analysis, link: string, kind: StoredLead["kind"]) {
  const subject =
    kind === "price-drop"
      ? "You're on the TokenTrim price-drop list"
      : `Your LLM bill could drop by ${usd(a.savingMonthly)} a month`;
  const lines = a.lines
    .map((r, i) => `<li>Workload ${i + 1}: ${escapeHtml(r.reason)}</li>`)
    .join("");
  const intro =
    kind === "price-drop"
      ? "<p>Thanks. We'll email you when a provider cuts a price enough to change your numbers. Nothing else, and every email has an unsubscribe link.</p>"
      : "";
  const html = `${intro}
<p><strong>Today:</strong> ${usd(a.currentMonthly)} a month<br>
<strong>After changes:</strong> ${usd(a.optimisedMonthly)} a month<br>
<strong>Saving:</strong> ${usd(a.savingMonthly)} a month (${usd(a.savingMonthly * 12)} a year)</p>
<ul>${lines}</ul>
<p><a href="${escapeHtml(link)}">Open your full report</a></p>
<p style="color:#64748b;font-size:12px">Estimates use official list prices. You got this because you asked for it on TokenTrim. Reply STOP and we will delete your email.</p>`;
  const text = `Today: ${usd(a.currentMonthly)}/mo. After changes: ${usd(a.optimisedMonthly)}/mo. Saving: ${usd(a.savingMonthly)}/mo.\n\nFull report: ${link}`;
  return { subject, html, text };
}

export async function sendEmail(to: string, msg: { subject: string; html: string; text: string }): Promise<"sent" | "off" | "failed"> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "TokenTrim <onboarding@resend.dev>";
  if (!key) return "off";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: msg.subject, html: msg.html, text: msg.text }),
      signal: AbortSignal.timeout(8000),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
