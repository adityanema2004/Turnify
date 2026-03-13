export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-4 text-center">
        <h2 className="text-2xl font-semibold">
          How Turnify works
        </h2>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8"> 
          <Step
            title="Create Today’s Queue"
            desc="Start a new queue for your business."
          />
          <Step
            title="Add Customers"
            desc="Select services and get estimated time."
          />
          <Step
            title="Serve & Track"
            desc="Customers track their turn via QR."
          />
        </div>
      </div>
    </section>
  );
}

function Step({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-2 text-sm text-slate-600">{desc}</p>
    </div>
  );
}
