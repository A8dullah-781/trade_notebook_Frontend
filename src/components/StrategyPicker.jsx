import { useState } from "react";

const Trash = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
  </svg>
);

export default function StrategyPicker({ strategies, value, onSelect, onDelete }) {
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const current = strategies.find((s) => String(s.id) === String(value));

  const del = async (s) => {
    setOpen(false);
    if (!window.confirm(`Delete "${s.name}"?`)) return;
    setErr("");
    try {
      await onDelete(s.id);
    } catch (e) {
      setErr(e.message || "Delete failed");
    }
  };

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        title={current?.name}
        className="flex w-full min-w-0 items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-white px-4 py-3 text-left outline-none focus:ring-2 focus:ring-brand"
      >
        <span className="min-w-0 flex-1 truncate">{current?.name ?? "Pick a strategy"}</span>
        <span className="shrink-0">▾</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_#14141f]">
            {strategies.map((s) => (
              <li key={s.id} className="flex items-center justify-between hover:bg-lilac">
                <button
                  type="button"
                  title={s.name}
                  onClick={() => { onSelect(String(s.id)); setOpen(false); setErr(""); }}
                  className="min-w-0 flex-1 truncate px-4 py-2 text-left"
                >
                  {s.name}
                </button>
                <button
                  type="button"
                  onClick={() => del(s)}
                  title="Delete strategy"
                  className="shrink-0 px-3 py-2 text-red-700 hover:text-red-900"
                >
                  <Trash />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {err && <p className="mt-1 text-sm font-bold text-red-700">{err}</p>}
    </div>
  );
}