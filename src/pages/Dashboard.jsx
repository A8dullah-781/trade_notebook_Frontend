import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DateTime } from "luxon";
import { useAuth } from "../context/AuthContext";
import { getSummaryApi, getCalendarApi } from "../api/dashboard";
import { getTradesApi } from "../api/trades";
import { getStrategiesApi } from "../api/strategies";
import { money, fmtR } from "../utils/format";
import MonthGrid from "../components/MonthGrid";
import PnlChart from "../components/PnlChart";
import TrendMini from "../components/TrendMini";
import { dirPill } from "../components/TradeCard";

const card = "min-w-0 rounded-3xl border-2 border-ink p-4";
const tone = (n) => (n > 0 ? "text-green-800" : n < 0 ? "text-red-800" : "");
const LATEST = 12;

// same column widths on every Latest trades row: pair | strategy | trend | R | P&L | badge
const ROW =
  "grid grid-cols-[minmax(0,1fr)_3.5rem_5.5rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_3.5rem_5.5rem_6rem] md:grid-cols-[minmax(7.5rem,9rem)_minmax(0,1fr)_3rem_3.75rem_6rem_5.75rem] md:gap-3 2xl:grid-cols-[minmax(9rem,11rem)_minmax(0,1fr)_3.5rem_4.5rem_7rem_6.5rem]";

// newest exit time first, newest id first when times are equal
const newestFirst = (a, b) =>
  new Date(b.exit_time) - new Date(a.exit_time) || Number(b.id) - Number(a.id);

// compact stat: title on the left, value on the right, one line
function Stat({ title, value, sub, bg }) {
  return (
    <div className={`${card} ${bg} flex items-center justify-between gap-3 !py-1.5`}>
      <p className="text-xs font-extrabold uppercase tracking-wide text-ink/70 2xl:text-sm">{title}</p>
      <p className="min-w-0 truncate text-3xl font-extrabold leading-none 2xl:text-4xl">
        {value}
        {sub && <span className="ml-1 text-[0.45em] opacity-60">{sub}</span>}
      </p>
    </div>
  );
}

function Donut({ score }) {
  const r = 52, c = 2 * Math.PI * r;
  const pct = score ?? 0;
  return (
    <svg viewBox="0 0 120 120" className="aspect-square h-36 lg:h-full lg:max-h-44">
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
  const [latest, setLatest] = useState(null);
  const [strategies, setStrategies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [height, setHeight] = useState(null);
  const wrapRef = useRef(null);

  const names = useMemo(() => Object.fromEntries(strategies.map((s) => [s.id, s.name])), [strategies]);

  // on large screens the dashboard fills the free height below the navbar (never less than 560px)
  useLayoutEffect(() => {
    const fit = () => {
      const el = wrapRef.current;
      if (!el) return;
      if (window.innerWidth < 1024) return setHeight(null);
      const top = el.getBoundingClientRect().top + window.scrollY;
      setHeight(Math.max(window.innerHeight - top - 24, 560));
    };
    fit();
    window.addEventListener("resize", fit);
    const ro = new ResizeObserver(fit); // also reacts when the verify banner is closed
    ro.observe(document.body);
    return () => {
      window.removeEventListener("resize", fit);
      ro.disconnect();
    };
  }, [summary]);

  useEffect(() => {
    getStrategiesApi().then(setStrategies).catch(() => {});
    // latest trades don't depend on the month
    getTradesApi({ page: 1 })
      .then((d) => setLatest([...d.trades].sort(newestFirst).slice(0, LATEST)))
      .catch(() => setLatest([]));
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
  const trades = latest ?? [];

  return (
    <div ref={wrapRef} style={height ? { height } : undefined} className={loading ? "opacity-60 transition" : "transition"}>
      <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-2 lg:grid-rows-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* top left: net P&L + chart */}
        <section className={`${card} flex flex-col bg-brand text-white shadow-[6px_6px_0_#14141f]`}>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button onClick={() => shift(-1)} className="grid h-8 w-8 place-items-center rounded-full border-2 border-white font-bold">‹</button>
              <span className="text-sm font-bold uppercase tracking-wide">{monthName} net P&L</span>
              <button
                onClick={() => shift(1)}
                disabled={month >= nowMonth}
                className="grid h-8 w-8 place-items-center rounded-full border-2 border-white font-bold disabled:opacity-30"
              >
                ›
              </button>
            </div>
            {bestLabel && (
              <span className="rotate-2 rounded-lg border-2 border-ink bg-sun px-3 py-1 text-xs font-bold text-ink">{bestLabel}</span>
            )}
          </div>
          <div className="mt-2 flex shrink-0 items-baseline gap-3">
           <p className="text-6xl font-black leading-none tracking-tight 2xl:text-7xl">{money(summary.netPnl)}</p>
            <p className="text-sm opacity-80">
              {summary.tradingDays} trading {summary.tradingDays === 1 ? "day" : "days"}
            </p>
          </div>
          <div className="mt-2 flex min-h-0 flex-1 flex-col">
            <PnlChart month={month} days={days} lastDay={lastDay} />
          </div>
        </section>

        {/* top right: discipline score on the left, the four stats stacked on the right */}
        <div className="grid min-h-0 min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <section className={`${card} flex min-h-0 flex-col bg-white`}>
            <h2 className="shrink-0 text-lg font-extrabold 2xl:text-xl">Discipline score</h2>
            <div className="grid min-h-0 flex-1 place-items-center py-1">
              <Donut score={d.score} />
            </div>
            <div className="shrink-0 space-y-1 text-sm">
              <div className="flex justify-between gap-2">
                <span>P&L when strategy followed</span>
                <b className={tone(d.followedPnl)}>{money(d.followedPnl)}</b>
              </div>
              <div className="flex justify-between gap-2">
                <span>P&L when strategy skipped</span>
                <b className={tone(d.skippedPnl)}>{money(d.skippedPnl)}</b>
              </div>
              <p className="pt-1 text-xs text-ink/50">{d.followedTrades} of {d.totalTrades} trades followed</p>
            </div>
          </section>

          <div className="grid min-h-0 gap-3 lg:grid-rows-4">
            <Stat title="Win days" value={summary.winDays} sub={`/ ${summary.tradingDays}`} bg="bg-mint" />
            <Stat title="Profit factor" value={summary.profitFactor == null ? "N/A" : Number(summary.profitFactor).toFixed(2)} bg="bg-sun" />
            <Stat title="Avg R" value={fmtR(summary.avgR)} bg="bg-lilac" />
            <Stat title="Max drawdown" value={money(summary.maxDrawdown)} bg="bg-blush" />
          </div>
        </div>

        {/* bottom left: calendar */}
        <section className={`${card} flex min-h-0 flex-col bg-white`}>
          <h2 className="mb-3 shrink-0 text-3xl font-extrabold">{monthDate.toFormat("LLLL")}</h2>
          <div className="min-h-0 flex-1">
           <MonthGrid month={month} days={days} todayDay={todayDay} fill={!!height} />
          </div>
        </section>

        {/* bottom right: latest trades, fixed row height, as many rows as fit, the rest scrolls */}
        {/* bottom right: latest trades, fixed row height, as many rows as fit, the rest scrolls */}
<section className={`${card} flex min-h-0 flex-col bg-white`}>
  <div className="mb-3 flex shrink-0 items-center justify-between">
    <h2 className="text-2xl font-extrabold">Latest trades</h2>
    <Link
      to="/trades"
      className="rounded-full border-2 border-ink bg-brand px-4 py-1.5 text-sm font-bold text-white shadow-[0_3px_0_#14141f] transition hover:-translate-y-0.5"
    >
      View all →
    </Link>
  </div>
  <div className="min-h-0 flex-1 overflow-y-auto pr-1 pt-1">
    {latest === null && <p className="text-sm text-ink/60">Loading...</p>}
    {latest !== null && trades.length === 0 && <p className="text-sm text-ink/60">No trades yet.</p>}
    {trades.map((t) => {
      const pnl = Number(t.pnl_amount);
      const strategy = names[t.strategy_id] ?? "-";
      return (
        <div
  key={t.id}
  className={`${ROW} h-14 shrink-0 border-b-2 border-dashed border-ink/15 text-sm md:text-base 2xl:text-lg`}
>
  <div className="flex min-w-0 items-center gap-2">
    <b>{t.pair}</b>
    <span className={dirPill(t.direction)}>{t.direction}</span>
  </div>
  <span title={strategy} className="hidden min-w-0 truncate text-ink/60 md:block">{strategy}</span>
  <span className="hidden md:block"><TrendMini direction={t.direction} /></span>
  <span className={`text-right font-bold tabular-nums ${tone(pnl)}`}>{fmtR(t.result_r)}</span>
  <span className={`text-right font-bold tabular-nums ${tone(pnl)}`}>{money(pnl)}</span>
  <span className={`hidden rounded-full px-2.5 py-1 text-center text-sm font-bold sm:block ${t.followed_strategy ? "bg-lilac" : "bg-sun"}`}>
    {t.followed_strategy ? "Followed" : "Skipped"}
  </span>
</div>
      );
    })}
    {trades.length > 0 && trades.length < 5 && (
      <Link
        to="/trades/new"
        className="mt-3 block rounded-2xl border-2 border-dashed border-ink/25 py-3 text-center font-bold text-ink/60 transition hover:border-ink hover:text-ink"
      >
        + Log another trade
      </Link>
    )}
  </div>
</section>
      </div>
    </div>
  );
}