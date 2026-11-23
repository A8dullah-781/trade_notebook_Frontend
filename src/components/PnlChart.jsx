import { useLayoutEffect, useRef, useState } from "react";
import { DateTime } from "luxon";
import { dayNum } from "./MonthGrid";
import { money } from "../utils/format";

export default function PnlChart({ month, days, lastDay }) {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 640, h: 220 });

  // the chart is drawn at the real size of its box, so it fills it on any screen
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width > 0 && height > 0) setSize({ w: Math.floor(width), h: Math.floor(height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { w: W, h: H } = size;
  const fs = Math.min(14, Math.max(10, W / 55)); // label size grows a little on big screens
  const PL = fs * 5.2, PR = 16, PT = 16, PB = fs * 2.4;

  const total = DateTime.fromISO(`${month}-01`).daysInMonth;
  const byDay = Object.fromEntries(days.map((d) => [dayNum(d), Number(d.total)]));
  const end = Math.min(lastDay, total);

  // running P&L for every day of the month (flat on days with no trades)
  let run = 0;
  const series = [];
  for (let day = 1; day <= end; day++) {
    const traded = byDay[day] !== undefined;
    if (traded) run = Math.round((run + byDay[day]) * 100) / 100;
    series.push({ day, value: run, traded });
  }

  const vals = series.map((p) => p.value);
  const min = Math.min(0, ...vals);
  let max = Math.max(0, ...vals);
  if (max === min) max = min + 1;
  const span = max - min;

  const x = (day) => PL + ((day - 1) / (total - 1)) * (W - PL - PR);
  const y = (v) => PT + ((max - v) / span) * (H - PT - PB);

  const pts = series.map((p) => [x(p.day), y(p.value)]);
  const line = pts.map((p) => p.join(",")).join(" ");
  const zeroY = y(0);
  const area = `${pts[0][0]},${zeroY} ${line} ${pts[pts.length - 1][0]},${zeroY}`;
  const last = series[series.length - 1];

  const allDays = Array.from({ length: total }, (_, i) => i + 1);
  const levels = [...new Set([max, 0, min])];
  const labelDays = allDays.filter((d) => d === 1 || d % 5 === 0);

  return (
    <>
      <div ref={ref} className="relative min-h-[10rem] w-full flex-1">
        <svg width={W} height={H} className="absolute inset-0">
          {allDays.map((d) => (
            <line key={d} x1={x(d)} x2={x(d)} y1={PT} y2={H - PB} stroke="white" strokeOpacity="0.1" />
          ))}

          {levels.map((v) => (
            <g key={v}>
              <line
                x1={PL} x2={W - PR} y1={y(v)} y2={y(v)}
                stroke="white" strokeOpacity={v === 0 ? 0.45 : 0.2} strokeDasharray={v === 0 ? "4 4" : "0"}
              />
              <text x={PL - 8} y={y(v) + fs / 3} textAnchor="end" fontSize={fs} fill="white" fillOpacity="0.8">
                {money(v)}
              </text>
            </g>
          ))}

          {labelDays.map((d) => (
            <text key={d} x={x(d)} y={H - PB / 3} textAnchor="middle" fontSize={fs} fill="white" fillOpacity="0.8">
              {d}
            </text>
          ))}

          <polygon points={area} fill="white" fillOpacity="0.08" />
          <polyline points={line} fill="none" stroke="#ffe27a" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />

          {series.filter((p) => p.traded).map((p) => (
            <circle key={p.day} cx={x(p.day)} cy={y(p.value)} r="4.5" fill="#ffe27a">
              <title>{`Day ${p.day}: ${money(p.value)}`}</title>
            </circle>
          ))}
          <circle cx={x(last.day)} cy={y(last.value)} r="7" fill="#ffe27a" stroke="#14141f" strokeWidth="2" />
        </svg>
      </div>
      {days.length === 0 && <p className="shrink-0 text-sm opacity-70">No trades this month yet.</p>}
    </>
  );
}