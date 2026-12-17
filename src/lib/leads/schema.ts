import { z } from "zod";
import { MAX_SHARE_LENGTH } from "../share/codec";

/** Monthly LLM spend bands the lead form offers. "" means not given. */
export const SPEND_BANDS = ["", "under-1k", "1k-10k", "10k-50k", "50k-plus"] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

/** What the lead form may send. Lengths are capped so the route cannot be used to store junk. */
export const LeadSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  company: z.string().trim().max(100).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z.enum(SPEND_BANDS).optional().default(""),
  /** "report": email me this report. "price-drop": tell me when a cheaper option fits. */
  kind: z.enum(["report", "price-drop"]),
  consent: z.literal(true),
  /** The encoded workload, so the server can recompute the numbers itself. */
  workload: z.string().max(MAX_SHARE_LENGTH),
  /** Honeypot: people never see this field, bots fill it. */
  website: z.string().max(200).optional().default(""),
});

export type Lead = z.infer<typeof LeadSchema>;

/** Largest request body the route will read, in bytes. */
export const MAX_LEAD_BODY = 8_000;
