const problems = [
  "Customers keep asking how long it will take",
  "Manual tokens are hard to manage",
  "No visibility into current queue",
  "Staff gets overwhelmed during rush hours",
];

export default function Problem() {
  return (
    <section className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h2 className="text-2xl font-semibold">
          Waiting shouldn’t feel chaotic
        </h2>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {problems.map((text) => (
            <div
              key={text}
              className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600"
            >
              {text}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
