import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import Avatar from "./Avatar";

const tabs = [
  ["/", "Dashboard"],
  ["/trades", "Trades"],
  ["/calendar", "Calendar"],
  ["/general", "General"],
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-8">
      <Link to="/" className="text-2xl font-extrabold">
        trade <span className="rounded-lg bg-sun px-2">notebook</span>
      </Link>

      <nav className="flex gap-1 rounded-full border-2 border-ink bg-white p-1">
        {tabs.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `rounded-full px-4 py-1.5 text-sm font-bold ${isActive ? "bg-ink text-white" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="relative flex items-center gap-3">
        <Link
          to="/trades/new"
          className="rounded-full border-2 border-ink bg-brand px-5 py-2 text-sm font-bold text-white shadow-[0_3px_0_#14141f]"
        >
          + Log a trade
        </Link>
       <button onClick={() => setMenu(!menu)} className="rounded-full">
  <Avatar user={user} size={40} />
</button>

        {menu && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
            <div className="absolute right-0 top-12 z-20 w-60 rounded-2xl border-2 border-ink bg-white p-3 shadow-[4px_4px_0_#14141f]">
              <p className="font-bold">{user.name}</p>
              <p className="mb-2 truncate text-xs text-ink/60">{user.email}</p>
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

      {confirm && (
        <Modal onClose={() => setConfirm(false)}>
          <h2 className="text-2xl font-extrabold">Log out?</h2>
          <p className="my-3 text-ink/60">You will need your email and password to get back in.</p>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setConfirm(false)}>Stay logged in</Button>
            <Button className="!bg-blush" onClick={logout}>Log out</Button>
          </div>
        </Modal>
      )}
    </header>
  );
}