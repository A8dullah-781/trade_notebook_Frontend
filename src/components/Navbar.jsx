import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import Logo from "./Logo";
import LogoutModal from "./popups/LogoutModal";

const tabs = [
  ["/", "Dashboard"],
  ["/trades", "Trades"],
  ["/calendar", "Calendar"],
  ["/general", "General"],
];

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const refs = useRef([]);
  const [pill, setPill] = useState(null);
  const [animate, setAnimate] = useState(false);

  const active = tabs.findIndex(([to]) => (to === "/" ? pathname === "/" : pathname.startsWith(to)));

  // the black pill sits behind the active tab and slides when the tab changes
  const measure = useCallback(() => {
    const el = refs.current[active];
    setPill(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true)); // no slide on first paint
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <header className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-3 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:px-8 lg:py-4">
      <Link to="/" className="order-1 whitespace-nowrap">
        <Logo className="text-2xl sm:text-3xl" />
      </Link>

      <nav className="relative order-3 flex w-full rounded-full border-2 border-ink bg-white p-1.5 lg:order-2 lg:w-auto">
        {pill && (
          <span
            className={`absolute bottom-1.5 top-1.5 rounded-full bg-ink ${animate ? "transition-all duration-300 ease-out" : ""}`}
            style={{ left: pill.left, width: pill.width }}
          />
        )}
        {tabs.map(([to, label], i) => (
          <Link
            key={to}
            to={to}
            ref={(el) => (refs.current[i] = el)}
            className={`relative z-10 flex-1 whitespace-nowrap rounded-full px-2 py-2 text-center text-sm font-bold transition-colors duration-300 sm:px-5 sm:text-[15px] lg:flex-none ${
              i === active ? "text-white" : "text-ink hover:text-brand"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      <div className="relative order-2 flex items-center gap-2 sm:gap-3 lg:order-3 lg:justify-self-end">
        <Link
          to="/trades/new"
          className="whitespace-nowrap rounded-full border-2 border-ink bg-brand px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#14141f] transition hover:-translate-y-0.5 sm:px-6 sm:py-2.5 sm:text-[15px]"
        >
          + Log<span className="hidden sm:inline"> a trade</span>
        </Link>
        <button onClick={() => setMenu(!menu)} className="rounded-full">
          <Avatar user={user} size={44} />
        </button>

        {menu && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
            <div className="absolute right-0 top-14 z-20 w-64 rounded-2xl border-2 border-ink bg-white p-3 shadow-[4px_4px_0_#14141f]">
              <p className="truncate font-bold" title={user.name}>{user.name}</p>
              <p className="mb-2 truncate text-xs text-ink/60" title={user.email}>{user.email}</p>
              <Link
                to="/account"
                onClick={() => setMenu(false)}
                className="block rounded-lg bg-mist px-3 py-2 text-sm font-bold"
              >
                Account settings
              </Link>
              <button
                onClick={() => { setMenu(false); setConfirm(true); }}
                className="mt-1 block w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-red-700"
              >
                Log out
              </button>
            </div>
          </>
        )}
      </div>

      {confirm && <LogoutModal onClose={() => setConfirm(false)} />}
    </header>
  );
}