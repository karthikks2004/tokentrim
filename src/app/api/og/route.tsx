import { ImageResponse } from "next/og";
import { analyse } from "@/lib/engine/engine";
import { decodeWorkload } from "@/lib/share/codec";
import { usd } from "@/lib/ui/format";

export const runtime = "edge";

const SIZE = { width: 1200, height: 630 };

export async function GET(req: Request) {
  const w = decodeWorkload(new URL(req.url).searchParams.get("w"));
  const a = w ? analyse(w.lines, { allowProviderSwitch: w.allowProviderSwitch }) : null;
  const share = a && a.currentMonthly > 0 ? Math.round((a.savingMonthly / a.currentMonthly) * 100) : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#1e1b4b",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, color: "#c7d2fe" }}>TokenTrim · LLM cost check</div>
        {a ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 44, color: "#e0e7ff" }}>
              {`${usd(a.currentMonthly)}/mo today`}
            </div>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 700, color: "#6ee7b7", marginTop: 12 }}>
              {`Save ${usd(a.savingMonthly)}/mo`}
            </div>
            <div style={{ display: "flex", fontSize: 40, color: "#e0e7ff", marginTop: 12 }}>
              {`${share}% off · ${usd(a.savingMonthly * 12)} a year`}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 80, fontWeight: 700 }}>What should your LLM bill be?</div>
        )}
        <div style={{ display: "flex", fontSize: 28, color: "#a5b4fc" }}>
          Official list prices from 7 providers · free, no sign-up
        </div>
      </div>
    ),
    { ...SIZE, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
