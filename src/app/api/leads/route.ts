import { NextResponse } from "next/server";
import { analyse } from "@/lib/engine/engine";
import { LeadSchema, MAX_LEAD_BODY } from "@/lib/leads/schema";
import { decodeWorkload } from "@/lib/share/codec";
import { allowRequest, clientIp } from "@/lib/server/guards";
import { reportEmail, saveLead, sendEmail } from "@/lib/server/leads";
import { siteUrl } from "@/lib/site";

const PER_IP_PER_HOUR = 5;

function fail(status: number, error: string) {
  return NextResponse.json({ ok: false, error }, { status });
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_LEAD_BODY) return fail(413, "That request is too large.");

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Something went wrong. Please try again.");
  }

  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) return fail(400, "Please enter a valid email and tick the box.");
  const lead = parsed.data;

  // Bots fill the hidden field. Answer as if it worked so they learn nothing.
  if (lead.website) return NextResponse.json({ ok: true });

  if (!allowRequest(`lead:${clientIp(req.headers)}`, PER_IP_PER_HOUR)) {
    return fail(429, "Too many tries from this network. Please try again in an hour.");
  }

  const w = decodeWorkload(lead.workload);
  if (!w) return fail(400, "Please run the calculator again first.");
  // Numbers are recomputed here, never taken from the browser.
  const a = analyse(w.lines, { allowProviderSwitch: w.allowProviderSwitch });

  const saved = await saveLead({
    email: lead.email,
    company: lead.company,
    role: lead.role,
    spend_band: lead.spendBand,
    kind: lead.kind,
    workload: lead.workload,
    monthly_spend: Math.round(a.currentMonthly * 100) / 100,
    monthly_saving: Math.round(a.savingMonthly * 100) / 100,
  });
  if (saved === "off") return fail(503, "Saving emails is switched off on this copy of the site.");
  if (saved === "failed") {
    // Log the event only, never the email address.
    console.error("leads: database write failed");
    return fail(502, "We could not save that just now. Please try again.");
  }

  const sent = await sendEmail(lead.email, reportEmail(a, `${siteUrl()}/r?w=${lead.workload}`, lead.kind));
  if (sent === "failed") console.error("leads: email send failed");
  return NextResponse.json({ ok: true, emailed: sent === "sent" });
}
