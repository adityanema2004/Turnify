export default function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 text-center">
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
        Smart Queue Management
        <br />
        for Modern Businesses
      </h1>

      <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
        Manage walk-ins, reduce waiting chaos, and keep customers informed —
        all in real time.
      </p>

      <div className="mt-10 flex justify-center gap-4">
        <a
          href="/business/demo/dashboard"
          className="rounded-xl bg-slate-900 px-6 py-3 text-sm font-medium text-white hover:bg-slate-800 transition"
        >
          View Live Demo
        </a>

        <a
          href="#how-it-works"
          className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
        >
          How It Works
        </a>
      </div>
    </section>
  );
}
