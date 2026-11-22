import { useEffect, useMemo, useState } from "react";
import { DateTime } from "luxon";
import { useAuth } from "../context/AuthContext";
import { getSummaryApi, getCalendarApi } from "../api/dashboard";
import { getStrategiesApi } from "../api/strategies";
import { money, fmtR } from "../utils/format";
import MonthGrid from "../components/MonthGrid";
import PnlChart from "../components/PnlChart";
import TrendMini from "../components/TrendMini";
import { dirPill } from "../components/TradeCard";

const card = "min-w-0 rounded-3xl border-2 border-ink p-5";
const tone = (n) => (n > 0 ? "text-green-800" : n < 0 ? "text-red-800" : "");

// the backend might name a field in snake_case or camelCase: take the first one that exists
const pick = (o, ...keys) => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
  return null;
};

function Stat({ title, value, sub, bg }) {
  return (
    <div className={`${card} ${bg}`}>
      <p className="text-xs font-bold uppercase text-ink/70">{title}</p>
      <p className="mt-2 text-4xl font-extrabold">
        {value}
        {sub && <span className="ml-1 text-lg opacity-60">{sub}</span>}
      </p>
    </div>
  );
}

function Donut({ score }) {
  const r = 52, c = 2 * Math.PI * r;
  const pct = score ?? 0;
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0">
      <circle cx="60" cy="60" r={r} fill="none" stroke="#eef0f8" strokeWidth="12" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke="#4f31e0" strokeWidth="12" strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * c} ${c}`} transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fontSize="24" fontWeight="800" fill="#14141f">
        {score == null ? "N/A" : `${score}%`}
      </text>
    </svg>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const today = DateTime.now().setZone(user.timezone);
  const nowMonth = today.toFormat("yyyy-LL");
  const [month, setMonth] = useState(nowMonth);
  const [summary, setSummary] = useState(null);
  const [days, setDays] = useState([]);
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const names = useMemo(() => Object.fromEntries(strategies.map((s) => [s.id, s.name])), [strategies]);

  useEffect(() => {
    getStrategiesApi().then(setStrategies).catch(() => {});
  }, []);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    setError("");
    Promise.all([getSummaryApi(month), getCalendarApi(month)])
      .then(([s, c]) => {
        if (stale) return;
        setSummary(s);
        setDays(c?.days ?? []);
      })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [month]);

  const shift = (n) => setMonth(DateTime.fromISO(`${month}-01`).plus({ months: n }).toFormat("yyyy-LL"));
  const monthDate = DateTime.fromISO(`${month}-01`);
  const monthName = monthDate.toFormat("LLLL yyyy");
  const lastDay = month === nowMonth ? today.day : monthDate.daysInMonth;
  const todayDay = month === nowMonth ? today.day : month < nowMonth ? 99 : 0;

  const best = summary?.bestDay;
  const bestLabel = best
    ? `Best day: ${DateTime.fromISO(String(best.day ?? best.date)).toFormat("d LLL")} · ${money(best.total ?? best.pnl)}`
    : null;

  if (error) return <p className="font-bold text-red-700">{error}</p>;
  if (!summary) return <p className="text-ink/60">Loading...</p>;

  const d = summary.discipline;

  return (
    <div className={loading ? "opacity-60 transition" : "transition"}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className={`${card} bg-brand text-white shadow-[6px_6px_0_#14141f]`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button onClick={() => shift(-1)} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white font-bold">‹</button>
              <span className="text-sm font-bold uppercase tracking-wide">{monthName} net P&L</span>
              <button
                onClick={() => shift(1)}
                disabled={month >= nowMonth}
                className="grid h-9 w-9 place-items-center rounded-full border-2 border-white font-bold disabled:opacity-30"
              >
                ›
              </button>
            </div>
            {bestLabel && (
              <span className="rotate-2 rounded-lg border-2 border-ink bg-sun px-3 py-1 text-xs font-bold text-ink">{bestLabel}</span>
            )}
          </div>
          <p className="mt-3 text-6xl font-extrabold">{money(summary.netPnl)}</p>
          <p className="mt-1 text-sm opacity-80">
            {summary.tradingDays} trading {summary.tradingDays === 1 ? "day" : "days"}
          </p>
          <PnlChart month={month} days={days} lastDay={lastDay} />
        </section>

        <div className="grid min-w-0 grid-cols-2 gap-5">
          <Stat title="Win days" value={summary.winDays} sub={`/ ${summary.tradingDays}`} bg="bg-mint" />
          <Stat title="Profit factor" value={summary.profitFactor == null ? "N/A" : Number(summary.profitFactor).toFixed(2)} bg="bg-sun" />
          <Stat title="Avg R" value={fmtR(summary.avgR)} bg="bg-lilac" />
          <Stat title="Max drawdown" value={money(summary.maxDrawdown)} bg="bg-blush" />
        </div>

        <section className={`${card} bg-white`}>
          <h2 className="mb-4 text-xl font-extrabold">{monthDate.toFormat("LLLL")}</h2>
          <MonthGrid month={month} days={days} todayDay={todayDay} />
        </section>

        <div className="grid min-w-0 grid-cols-1 gap-5">
          <section className={`${card} flex items-center gap-5 bg-white`}>
            <Donut score={d.score} />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-extrabold">Discipline score</h2>
              <div className="mt-2 flex justify-between gap-2 text-sm">
                <span>P&L when strategy followed</span>
                <b className={tone(d.followedPnl)}>{money(d.followedPnl)}</b>
              </div>
              <div className="flex justify-between gap-2 text-sm">
                <span>P&L when strategy skipped</span>
                <b className={tone(d.skippedPnl)}>{money(d.skippedPnl)}</b>
              </div>
              <p className="mt-2 text-xs text-ink/50">{d.followedTrades} of {d.totalTrades} trades followed</p>
            </div>
          </section>

          <section className={`${card} bg-white`}>
            <h2 className="mb-3 text-xl font-extrabold">Latest trades</h2>
            {summary.latestTrades.length === 0 && <p className="text-sm text-ink/60">No trades yet.</p>}
            {summary.latestTrades.map((t, i) => {
              const pnl = Number(pick(t, "pnl_amount", "pnlAmount", "pnl"));
              const r = pick(t, "result_r", "resultR", "r");
              const followed = pick(t, "followed_strategy", "followedStrategy", "followed");
              const strategy =
                pick(t, "strategy_name", "strategyName", "strategy") ?? names[pick(t, "strategy_id", "strategyId")] ?? "-";
              return (
                <div key={t.id ?? i} className="flex items-center gap-3 border-b-2 border-dashed border-ink/15 py-2 text-sm last:border-0">
                  <div className="flex shrink-0 items-center gap-2">
                    <b>{t.pair}</b>
                    <span className={dirPill(t.direction)}>{t.direction}</span>
                  </div>
                  <span title={strategy} className="min-w-0 flex-1 truncate text-ink/60">{strategy}</span>
                  <TrendMini direction={t.direction} />
                  <span className={`shrink-0 whitespace-nowrap font-bold ${tone(pnl)}`}>
                    {fmtR(r)} · {money(pnl)}
                  </span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${followed ? "bg-lilac" : "bg-sun"}`}>
                    {followed ? "Followed" : "Skipped"}
                  </span>
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
}