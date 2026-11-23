// the calendar illustration: g = green day, p = red day, n = no trades
const CELLS = [
  "g", "p", "g", "n", "n", "g", "g",
  "g", "g", "n", "g", "p", "g", "g",
  "g", "g", "p", "p", "g", "g", "p",
  "g", "g", "p", "p", "g", "g", "p",
];
const COLOR = { g: "bg-mint", p: "bg-blush", n: "bg-[#eceffa]" };

function Illustration() {
  return (
    <div className="relative w-[86%] self-start pt-4">
      <div className="-rotate-3 rounded-2xl border-2 border-ink bg-white p-3">
        <div className="grid grid-cols-7 gap-2">
          {CELLS.map((c, i) => (
            <span key={i} className={`aspect-square rounded-lg ${COLOR[c]}`} />
          ))}
        </div>
      </div>
      <span className="absolute right-3 top-0 rotate-2 whitespace-nowrap rounded-lg border-2 border-ink bg-sun px-3 py-1 text-xs font-extrabold text-ink">
        green days = good days
      </span>
    </div>
  );
}

const Logo = ({ className = "" }) => (
  <div className={`font-extrabold ${className}`}>
    trade <span className="rounded-lg bg-sun px-2 text-ink">notebook</span>
  </div>
);

export default function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <div className="grid w-full max-w-[60rem] overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-[8px_8px_0_#14141f] md:min-h-[34.5rem] md:grid-cols-2">
        {/* tablet and desktop: blue panel */}
        <div className="hidden flex-col bg-brand p-10 text-white md:flex">
          <Logo className="text-2xl" />

          <div className="my-auto flex flex-col gap-10 pt-10">
            <div>
              <h1 className="text-5xl font-extrabold leading-[0.95] tracking-tight">
                Your trades,
                <br />
                written down.
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-90">
                A notebook for the trades you take on your broker. Log them, see your days, and learn from every one.
              </p>
            </div>
            <Illustration />
          </div>
        </div>

        {/* phone: blue header band with the branding */}
        <div className="bg-brand px-6 py-6 text-white md:hidden">
          <Logo className="text-2xl" />
          <h1 className="mt-4 text-3xl font-extrabold leading-none tracking-tight">Your trades, written down.</h1>
          <p className="mt-2 text-sm opacity-90">Log them, see your days, and learn from every one.</p>
          <div className="mt-4 flex gap-1.5">
            {CELLS.slice(0, 7).map((c, i) => (
              <span key={i} className={`h-5 flex-1 rounded-md ${COLOR[c]}`} />
            ))}
          </div>
        </div>

        {/* form */}
        <div className="flex flex-col justify-center p-6 sm:p-8 md:p-10">{children}</div>
      </div>
    </div>
  );
}