import { DateTime } from "luxon";
import { money } from "../utils/format";

const HEAD = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const dayNum = (d) => Number(String(d.day).slice(-2));
const countOf = (d) => d.count ?? d.tradeCount ?? d.trades_count ?? d.tradesCount ?? d.trades ?? null;

function tone(d) {
  const c = String(d.color ?? "").toLowerCase();
  const t = Number(d.total);
  if (c === "green" || (!c && t > 0)) return "bg-mint text-green-900 border-green-700/30";
  if (c === "pink" || c === "red" || (!c && t < 0)) return "bg-blush text-red-900 border-red-700/30";
  return "bg-[#e3e5f1] text-ink/70 border-ink/15";
}

const lift = "transition duration-150 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#14141f]";

// big: square cells (Calendar page below laptop size) · fill: rows stretch to fit the parent (laptop and up)
// showCount: also show "N trades" under the amount
export default function MonthGrid({ month, days, selected, onSelect, todayDay = 99, big = false, fill = false, showCount = false }) {
  const first = DateTime.fromISO(`${month}-01`);
  const lead = first.weekday - 1; // Monday first
  const byDay = Object.fromEntries(days.map((d) => [dayNum(d), d]));
  const shape = big ? "aspect-square" : fill ? "" : "h-12 sm:h-14";

  const numCls = big ? "text-base sm:text-xl lg:text-2xl" : "text-sm";
  const dotCls = big ? "h-7 w-7 text-sm sm:h-10 sm:w-10 sm:text-xl" : "h-6 w-6 text-xs";
  const amtCls = big ? "text-[11px] sm:text-sm lg:text-base" : "text-[10px]";
  const gap = big ? "gap-1.5 sm:gap-2.5" : "gap-1.5 sm:gap-2";
  const hideSmall = fill ? "" : "hidden sm:block"; // amounts and counts need more room than a phone cell has

  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: first.daysInMonth }, (_, i) => i + 1),
  ];
  const weeks = Math.ceil(cells.length / 7);

  // in fill mode every size is a percentage of the cell's own height (cqh), so everything always fits
  const number = (n, hasTrade) => {
    if (n === todayDay) {
      const st = fill
        ? {
            width: "clamp(22px, 46cqh, 38px)",
            height: "clamp(22px, 46cqh, 38px)",
            fontSize: hasTrade ? "clamp(11px, 24cqh, 19px)" : "clamp(13px, 34cqh, 23px)",
          }
        : undefined;
      return (
        <span style={st} className={`grid place-items-center rounded-full bg-ink font-extrabold leading-none text-white ${fill ? "" : dotCls}`}>
          {n}
        </span>
      );
    }
    const traded = showCount ? 24 : 30;
    const st = fill ? { fontSize: hasTrade ? `clamp(12px, ${traded}cqh, 24px)` : "clamp(14px, 44cqh, 32px)" } : undefined;
    return (
      <span style={st} className={`font-extrabold leading-none ${fill ? "" : numCls}`}>
        {n}
      </span>
    );
  };

  const box = `${shape} flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 ${
    fill ? "gap-[2%] p-0.5" : "gap-0.5 p-1 sm:p-1.5"
  } ${lift}`;
  const boxStyle = fill ? { containerType: "size" } : undefined;

  return (
    <div className={fill ? "flex h-full flex-col" : ""}>
      <div className={`mb-2 grid shrink-0 grid-cols-7 text-center font-bold text-ink/60 ${gap} ${big || fill ? "text-[10px] sm:text-xs" : "text-[10px]"}`}>
        {HEAD.map((h, i) => (
          <span key={h} className={i > 4 ? "text-ink/40" : ""}>{h}</span>
        ))}
      </div>
      <div
        className={`grid grid-cols-7 ${gap} ${fill ? "min-h-0 flex-1" : ""}`}
        style={fill ? { gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` } : undefined}
      >
        {cells.map((n, i) => {
          if (!n) return <div key={`e${i}`} />;
          const d = byDay[n];

          if (!d) {
            const future = n > todayDay;
            return (
              <div
                key={n}
                style={boxStyle}
                className={`${box} text-ink/60 ${future ? "border-dashed border-ink/25" : "border-transparent bg-[#e3e5f1]"}`}
              >
                {number(n, false)}
              </div>
            );
          }

          const count = countOf(d);
          const Tag = onSelect ? "button" : "div";
          return (
            <Tag
              key={n}
              type={onSelect ? "button" : undefined}
              onClick={onSelect ? () => onSelect(d, n) : undefined}
              title={`${n}: ${money(d.total)}`}
              style={boxStyle}
              className={`${box} ${tone(d)} ${selected === n ? "-translate-y-0.5 !border-ink shadow-[3px_3px_0_#14141f]" : ""}`}
            >
              {number(n, true)}
              <span
                style={fill ? { fontSize: `clamp(9px, ${showCount ? 17 : 20}cqh, 14px)` } : undefined}
                className={`max-w-full truncate font-extrabold leading-tight ${hideSmall || "block"} ${hideSmall ? "" : ""} ${fill ? "" : amtCls}`}
              >
                {money(d.total)}
              </span>
              {(big || showCount) && count != null && (
                <span
                  style={fill ? { fontSize: "clamp(8px, 13cqh, 12px)" } : undefined}
                  className={`${hideSmall || "block"} font-bold leading-none opacity-70 ${fill ? "" : "text-[11px]"}`}
                >
                  {count} {Number(count) === 1 ? "trade" : "trades"}
                </span>
              )}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}