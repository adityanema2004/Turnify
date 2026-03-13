const cases = ["Salons", "Clinics", "Turf Bookings", "Service Counters"];

export default function UseCases() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h2 className="text-2xl font-semibold">
          Built for everyday businesses
        </h2>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          {cases.map((c) => (
            <span
              key={c}
              className="rounded-full border border-slate-300 px-5 py-2 text-sm text-slate-700"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
