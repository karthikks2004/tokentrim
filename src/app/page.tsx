import { Calculator } from "@/components/Calculator";
import { Receipt } from "@/components/landing/Receipt";
import { CHECKED, MODELS, PROVIDERS } from "@/lib/pricing/catalog";

const providers = Object.values(PROVIDERS);

const steps = [
  {
    title: "Describe what you run",
    body: "Pick a model and fill in requests, tokens and task type. Or type it in plain English, or drop in a usage CSV from your provider.",
  },
  {
    title: "We price it, line by line",
    body: "Every line is costed on the provider's own list price, then trimmed by five levers in a fixed order so nothing is counted twice.",
  },
  {
    title: "Get the changes, ranked",
    body: "A plan you can hand to an engineer: what to switch, cache or batch, what each saves and how much work it is.",
  },
];

const levers = [
  { name: "Right-size the model", body: "Move to the cheapest model that still meets the quality bar you set. Never to a pricier one." },
  { name: "Route simple requests", body: "Send the easy share of traffic one tier down. Lines you mark as frontier are never routed." },
  { name: "Prompt caching", body: "Pay the cached price for the part of each prompt that repeats, minus the cost of writing it." },
  { name: "Batch API", body: "Half price for work that can wait, where the provider offers it." },
  { name: "Committed capacity", body: "Meterline takes a flat 20% off what is left, for bills where that is worth it." },
];

const faqs = [
  {
    q: "Where do the prices come from?",
    a: `Each provider's official pricing page, checked on ${CHECKED}. The source for every row is listed in PRICING_SOURCES.md in the repository.`,
  },
  {
    q: "Do you see my data?",
    a: "No. The math runs in your browser. A usage CSV is read on your device and never uploaded. We only store an email if you choose to leave one.",
  },
  {
    q: "What if there is nothing to save?",
    a: "Then we say so. If your own changes would save under $50 or under 10% a month, the result tells you you are already lean.",
  },
  {
    q: "Will it tell me to use a worse model?",
    a: "Only as far as you allow. You set the quality bar per line, and frontier lines keep a frontier model.",
  },
];

export default function Home() {
  return (
    <>
      <header className="relative overflow-hidden bg-indigo-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(129,140,248,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.18),transparent_50%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:40px_40px]"
        />
        <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <span className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-white text-indigo-950">✂</span>
            TokenTrim
          </span>
          <a href="#calculator" className="rounded-full border border-white/30 px-4 py-1.5 text-sm font-medium hover:bg-white/10">
            Check my bill
          </a>
        </nav>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-8 lg:grid-cols-[1.15fr_1fr] lg:pb-28 lg:pt-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-indigo-100 ring-1 ring-white/20">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
              Free LLM cost check · prices checked {CHECKED}
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Find out what your LLM bill{" "}
              <span className="bg-gradient-to-r from-emerald-300 to-indigo-200 bg-clip-text text-transparent">should</span> be
            </h1>
            <p className="mt-6 max-w-xl text-lg text-indigo-100">
              Describe each workload. We price it on today&apos;s official list prices from {providers.length} providers and show
              which changes would cut it, and by how much. No sign-up.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#calculator"
                className="rounded-lg bg-emerald-400 px-6 py-3 font-semibold text-indigo-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-300"
              >
                Calculate my savings
              </a>
              <a href="#how" className="rounded-lg px-6 py-3 font-semibold text-white ring-1 ring-white/30 hover:bg-white/10">
                How it works
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-white/15 pt-6">
              <div>
                <dt className="text-sm text-indigo-200">Providers</dt>
                <dd className="text-2xl font-bold">{providers.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-indigo-200">Models</dt>
                <dd className="text-2xl font-bold">{MODELS.length}</dd>
              </div>
              <div>
                <dt className="text-sm text-indigo-200">Levers</dt>
                <dd className="text-2xl font-bold">{levers.length}</dd>
              </div>
            </dl>
          </div>
          <Receipt />
        </div>
      </header>

      <main>
        <section id="how" aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-20">
          <h2 id="how-heading" className="text-3xl font-bold tracking-tight text-slate-900">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-indigo-100 font-bold text-indigo-800">{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-slate-700">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="levers-heading" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <h2 id="levers-heading" className="text-3xl font-bold tracking-tight text-slate-900">Five levers, applied in order</h2>
            <p className="mt-3 max-w-2xl text-slate-700">
              Each lever works on what the one before it left. That is why the total is honest: a saving is never claimed twice.
            </p>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {levers.map((l, i) => (
                <li key={l.name} className="relative rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200">
                  <span className="font-mono text-sm text-indigo-700">0{i + 1}</span>
                  <h3 className="mt-2 font-semibold text-slate-900">{l.name}</h3>
                  <p className="mt-2 text-sm text-slate-700">{l.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="calculator" aria-labelledby="calc-heading" className="mx-auto max-w-3xl scroll-mt-6 px-4 py-20">
          <h2 id="calc-heading" className="text-3xl font-bold tracking-tight text-slate-900">Check your bill</h2>
          <p className="mt-3 text-slate-700">
            The first line is filled in with the example on the receipt above. Change it to match what you run.
          </p>
          <div className="mt-10">
            <Calculator />
          </div>
        </section>

        <section aria-labelledby="trust-heading" className="bg-indigo-950 text-white">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <h2 id="trust-heading" className="text-3xl font-bold tracking-tight">Priced on list prices from</h2>
            <ul className="mt-8 flex flex-wrap gap-3">
              {providers.map((p) => (
                <li key={p.id}>
                  <a
                    href={p.sourceUrl}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-medium ring-1 ring-white/20 hover:bg-white/20"
                  >
                    {p.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-indigo-200">Each name links to the pricing page we read on {CHECKED}.</p>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl px-4 py-20">
          <h2 id="faq-heading" className="text-3xl font-bold tracking-tight text-slate-900">Questions</h2>
          <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {faqs.map((f) => (
              <details key={f.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-slate-900">
                  {f.q}
                  <span aria-hidden="true" className="ml-4 text-indigo-700 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-slate-700">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600">
          <span>TokenTrim, a free cost check by Meterline.</span>
          <a className="underline hover:text-slate-900" href="https://github.com/karthikks2004/tokentrim" rel="noopener noreferrer" target="_blank">
            Source on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
