export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold tracking-tight">
          Turnify
        </h1>

        <a
          href="/business/demo/dashboard"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-800 transition"
        >
          View Demo
        </a>
      </div>
    </nav>
  );
}
