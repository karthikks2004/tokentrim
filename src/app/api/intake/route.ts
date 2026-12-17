import { NextResponse } from "next/server";
import { z } from "zod";
import { intakeSystemPrompt } from "@/lib/intake/prompt";
import { parseIntake } from "@/lib/intake/parse";
import { allowRequest, clientIp, recordSpend, underDailyCap } from "@/lib/server/guards";

export const runtime = "nodejs";

const MAX_CHARS = 2000;
const PER_HOUR = 10;
const DAILY_CAP_USD = Number(process.env.LLM_DAILY_CAP_USD ?? "5");
// Intake model prices, USD per 1M tokens (see PRICING_SOURCES.md).
const INPUT_PRICE = 0.25;
const OUTPUT_PRICE = 1.5;

const Body = z.object({ text: z.string().trim().min(10).max(MAX_CHARS) });

export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return NextResponse.json({ error: "AI intake is off. Please use the form." }, { status: 503 });
  }

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json(
      { error: `Describe your workload in 10 to ${MAX_CHARS} characters.` },
      { status: 400 },
    );
  }

  if (!allowRequest(`intake:${clientIp(req.headers)}`, PER_HOUR)) {
    return NextResponse.json({ error: "Too many tries. Please use the form or wait an hour." }, { status: 429 });
  }
  if (!underDailyCap(DAILY_CAP_USD)) {
    return NextResponse.json({ error: "AI intake is resting for today. Please use the form." }, { status: 503 });
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";
  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: intakeSystemPrompt() }] },
          contents: [{ role: "user", parts: [{ text: body.text }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 1500 },
        }),
        signal: AbortSignal.timeout(15_000),
      },
    );
  } catch {
    return NextResponse.json({ error: "The AI did not answer in time. Please use the form." }, { status: 504 });
  }

  if (!res.ok) {
    console.error(`intake: model API returned ${res.status}`);
    return NextResponse.json({ error: "The AI could not read that. Please use the form." }, { status: 502 });
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  };
  const usage = data.usageMetadata ?? {};
  recordSpend(
    ((usage.promptTokenCount ?? 0) * INPUT_PRICE + (usage.candidatesTokenCount ?? 0) * OUTPUT_PRICE) / 1_000_000,
  );

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
  const result = parseIntake(text);
  if (!result.ok) {
    return NextResponse.json({ error: `${result.error} Please use the form.` }, { status: 422 });
  }
  return NextResponse.json({ lines: result.lines });
}
