export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen grid place-items-center p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-[8px_8px_0_#14141f] md:grid-cols-2">
        <div className="hidden bg-brand p-10 text-white md:flex md:flex-col md:justify-between">
          <div className="text-2xl font-extrabold">
            trade <span className="rounded-lg bg-sun px-2 text-ink">notebook</span>
          </div>
          <div>
            <h1 className="text-5xl font-extrabold leading-none">Your trades, written down.</h1>
            <p className="mt-4 opacity-90">Log them, see your days, and learn from every one.</p>
          </div>
          <span className="w-fit -rotate-2 rounded-lg border-2 border-ink bg-sun px-3 py-1 text-sm font-bold text-ink">
            green days = good days
          </span>
        </div>
        <div className="p-8 md:p-10">{children}</div>
      </div>
    </div>
  );
}
