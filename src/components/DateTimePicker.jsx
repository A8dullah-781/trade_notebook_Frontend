import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DateTime } from "luxon";
import Modal from "./ui/Modal";

const FMT = "yyyy-LL-dd'T'HH:mm";
const HEAD = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const HOURS = Array.from({ length: 12 }, (_, i) => [i + 1, String(i + 1)]);
const MINUTES = Array.from({ length: 60 }, (_, i) => [i, String(i).padStart(2, "0")]);
const MERIDIEM = [["AM", "AM"], ["PM", "PM"]];

const parse = (v) => {
  const d = v ? DateTime.fromFormat(v, FMT) : null;
  return d?.isValid ? d : null;
};

// one scrolling column; the selected item is centered when the popup opens
function Column({ items, selected, onPick }) {
  const box = useRef(null);
  useEffect(() => {
    const c = box.current;
    const el = c?.querySelector('[data-sel="1"]');
    if (c && el) c.scrollTop = el.offsetTop - c.clientHeight / 2 + el.clientHeight / 2;
  }, []);
  return (
    <div ref={box} className="relative h-40 flex-1 space-y-1 overflow-y-auto rounded-2xl bg-mist p-1.5">
      {items.map(([key, text]) => (
        <button
          type="button"
          key={key}
          data-sel={key === selected ? "1" : "0"}
          onClick={() => onPick(key)}
          className={`block h-9 w-full rounded-xl text-sm font-bold ${key === selected ? "bg-ink text-white" : "hover:bg-white"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function DateTimePicker({ label, value, onChange, placeholder = "Pick date and time" }) {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => (parse(value) ?? DateTime.now()).startOf("month"));

  const current = parse(value);
  const draft = current ?? DateTime.now().set({ second: 0, millisecond: 0 });
  const emit = (dt) => onChange(dt.toFormat(FMT));

  const openIt = () => {
    setView((parse(value) ?? DateTime.now()).startOf("month"));
    setOpen(true);
  };

  const pickDay = (n) => emit(draft.set({ year: view.year, month: view.month, day: n }));
  const hour12 = draft.hour % 12 || 12;
  const pm = draft.hour >= 12;
  const setHour = (h) => emit(draft.set({ hour: (h % 12) + (pm ? 12 : 0) }));
  const setMinute = (m) => emit(draft.set({ minute: m }));
  const setMeridiem = (m) => emit(draft.set({ hour: (draft.hour % 12) + (m === "PM" ? 12 : 0) }));

  const today = DateTime.now();
  const cells = [
    ...Array.from({ length: view.weekday - 1 }, () => null), // Monday first
    ...Array.from({ length: view.daysInMonth }, (_, i) => i + 1),
  ];
  const isSel = (n) => current && current.year === view.year && current.month === view.month && current.day === n;
  const isToday = (n) => today.year === view.year && today.month === view.month && today.day === n;

  return (
    <div className="mb-4">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60">{label}</span>
      <button
        type="button"
        onClick={openIt}
        className="flex w-full items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-white px-4 py-3 text-left outline-none focus:ring-2 focus:ring-brand"
      >
        <span className={`truncate ${current ? "" : "text-ink/50"}`}>
          {current ? current.toFormat("ccc, d LLL yyyy · h:mm a") : placeholder}
        </span>
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>

      {open &&
        createPortal(
          <Modal onClose={() => setOpen(false)}>
            <h2 className="mb-3 text-xl font-extrabold">{label}</h2>

            {/* month */}
            <div className="mb-2 flex items-center justify-between">
              <button type="button" onClick={() => setView(view.minus({ months: 1 }))} className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink font-bold">‹</button>
              <b>{view.toFormat("LLLL yyyy")}</b>
              <button type="button" onClick={() => setView(view.plus({ months: 1 }))} className="grid h-9 w-9 place-items-center rounded-full border-2 border-ink font-bold">›</button>
            </div>

            <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold text-ink/60">
              {HEAD.map((h) => <span key={h}>{h}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((n, i) =>
                n ? (
                  <button
                    type="button"
                    key={i}
                    onClick={() => pickDay(n)}
                    className={`aspect-square rounded-xl text-sm font-bold ${
                      isSel(n)
                        ? "bg-ink text-white"
                        : isToday(n)
                          ? "border-2 border-brand text-brand hover:bg-lilac"
                          : "hover:bg-lilac"
                    }`}
                  >
                    {n}
                  </button>
                ) : (
                  <span key={i} />
                ),
              )}
            </div>

            {/* time */}
            <p className="mb-1 mt-4 text-xs font-bold uppercase tracking-wide text-ink/60">Time</p>
            <div className="flex gap-2">
              <Column items={HOURS} selected={hour12} onPick={setHour} />
              <Column items={MINUTES} selected={draft.minute} onPick={setMinute} />
              <Column items={MERIDIEM} selected={pm ? "PM" : "AM"} onPick={setMeridiem} />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="min-w-0 truncate text-sm font-bold text-ink/60">
                {current ? current.toFormat("ccc, d LLL · h:mm a") : "No date picked yet"}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="shrink-0 rounded-full border-2 border-ink bg-brand px-6 py-2 text-sm font-bold text-white shadow-[0_3px_0_#14141f]"
              >
                Done
              </button>
            </div>
          </Modal>,
          document.body,
        )}
    </div>
  );
}