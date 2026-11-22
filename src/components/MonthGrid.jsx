import { DateTime } from "luxon";
import { money } from "../utils/format";

const HEAD = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const dayNum = (d) => Number(String(d.day).slice(-2));

function tone(d) {
  const c = String(d.color ?? "").toLowerCase();
  const t = Number(d.total);
  if (c === "green" || (!c && t > 0)) return "bg-mint text-green-900";
  if (c === "pink" || c === "red" || (!c && t < 0)) return "bg-blush text-red-900";
  return "bg-mist text-ink/70";
}

const hover = "transition duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#14141f]";

export default function MonthGrid({ month, days, selected, onSelect, todayDay = 99 }) {
  const first = DateTime.fromISO(`${month}-01`);
  const lead = first.weekday - 1; // Monday first
  const byDay = Object.fromEntries(days.map((d) => [dayNum(d), d]));

  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: first.daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[10px] font-bold text-ink/60">
        {HEAD.map((h) => <span key={h}>{h}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {cells.map((n, i) => {
          if (!n) return <div key={`e${i}`} />;
          const d = byDay[n];

          if (!d) {
            const future = n > todayDay;
            return (
              <div
                key={n}
                className={`aspect-square min-w-0 overflow-hidden rounded-xl p-1.5 text-xs font-bold text-ink/60 ${hover} ${
                  future ? "border-2 border-dashed border-ink/25" : "bg-mist"
                }`}
              >
                {n}
              </div>
            );
          }

          const Tag = onSelect ? "button" : "div";
          return (
            <Tag
              key={n}
              type={onSelect ? "button" : undefined}
              onClick={onSelect ? () => onSelect(d, n) : undefined}
              title={`${n}: ${money(d.total)}`}
              className={`aspect-square min-w-0 overflow-hidden rounded-xl p-1.5 text-left font-bold ${tone(d)} ${hover} ${
                selected === n ? "outline outline-2 outline-ink" : ""
              }`}
            >
              <span className="block text-xs">{n}</span>
              <span className="mt-1 block truncate text-xs">{money(d.total)}</span>
            </Tag>
          );
        })}
      </div>
    </div>
  );
}