import type { Metadata } from "next";
import Link from "next/link";
import { analyse } from "@/lib/engine/engine";
import { decodeWorkload } from "@/lib/share/codec";
import { siteUrl } from "@/lib/site";
import { usd } from "@/lib/ui/format";
import { Results } from "@/components/Results";

interface Props {
  searchParams: Promise<{ w?: string | string[] }>;
}

function param(v: string | string[] | undefined): string | null {
  return typeof v === "string" ? v : null;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const raw = param((await searchParams).w);
  const w = decodeWorkload(raw);
  if (!w || !raw) return { title: "Shared LLM cost report · TokenTrim", robots: { index: false } };
  const a = analyse(w.lines, { allowProviderSwitch: w.allowProviderSwitch });
  const title = `This LLM bill could drop by ${usd(a.savingMonthly)} a month`;
  const description = `${usd(a.currentMonthly)} a month today, ${usd(a.optimisedMonthly)} after changes. Check your own workload free on TokenTrim.`;
  const url = `${siteUrl()}/r?w=${raw}`;
  const image = `${siteUrl()}/api/og?w=${raw}`;
  return {
    title,
    description,
    robots: { index: false },
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", images: [{ url: image, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SharedReport({ searchParams }: Props) {
  const w = decodeWorkload(param((await searchParams).w));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Shared LLM cost report</p>
      {w ? (
        <>
          <h1 className="mt-2 mb-8 text-3xl font-bold text-slate-900">Someone shared their LLM bill check</h1>
          <Results analysis={analyse(w.lines, { allowProviderSwitch: w.allowProviderSwitch })} />
        </>
      ) : (
        <h1 className="mt-2 mb-8 text-3xl font-bold text-slate-900">This link is broken or out of date</h1>
      )}
      <Link
        href="/"
        className="mt-10 inline-block rounded-lg bg-indigo-700 px-5 py-3 font-semibold text-white hover:bg-indigo-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300"
      >
        Check your own bill
      </Link>
    </main>
  );
}
