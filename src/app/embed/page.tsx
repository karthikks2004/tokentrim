import type { Metadata } from "next";
import { EmbedWidget } from "@/components/EmbedWidget";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { title: "TokenTrim widget", robots: { index: false } };

export default function Embed() {
  return (
    <main className="p-2">
      <EmbedWidget site={siteUrl()} />
    </main>
  );
}
