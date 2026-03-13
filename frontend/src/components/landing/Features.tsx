const features = [
  {
    title: "Live Queue View",
    desc: "See who’s waiting and who’s being served in real time.",
  },
  {
    title: "Customer QR Tracking",
    desc: "Customers track their turn on their phone.",
  },
  {
    title: "Multi-Staff Serving",
    desc: "Serve multiple customers in parallel.",
  },
  {
    title: "No App Required",
    desc: "Works instantly in any browser.",
  },
];

export default function Features() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h2 className="text-2xl font-semibold">
          Why businesses choose Turnify
        </h2>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 p-6 hover:shadow-md transition"
            >
              <h3 className="font-medium">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
