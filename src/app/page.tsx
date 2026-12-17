import { Calculator } from "@/components/Calculator";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-16">
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">Free LLM cost check</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
          Find out what your LLM bill should be
        </h1>
        <p className="mt-4 text-lg text-slate-700">
          Describe each workload. We price it on today&apos;s official list prices and show which changes would cut it, and by how much. No sign-up.
        </p>
      </header>
      <Calculator />
    </main>
  );
}
