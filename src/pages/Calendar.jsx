import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { DateTime } from "luxon";
import { useAuth } from "../context/AuthContext";
import { getCalendarApi } from "../api/dashboard";
import { getTradesApi } from "../api/trades";
import { getStrategiesApi } from "../api/strategies";
import { money, fmtR, fmtTime, dayStartUtc } from "../utils/format";
import MonthGrid, { dayNum } from "../components/MonthGrid";
import TradeModal from "../components/TradeModal";
import { dirPill } from "../components/TradeCard";

const tone = (n) => (n > 0 ? "text-green-800" : n < 0 ? "text-red-800" : "");
const headBg = (n) => (n > 0 ? "bg-mint" : n < 0 ? "bg-blush" : "bg-mist");
const chip = "rounded-full border-2 border-ink/15 bg-white px-3 py-1 text-sm font-bold";

// all trades of one day: keep loading pages until a page comes back short
async function fetchDay(from, to) {
  let page = 1;
  let all = [];
  while (page <= 10) {
    const d = await getTradesApi({ from, to, page });
    all = all.concat(d.trades);
    if (d.trades.length < 20) break;
    page++;
  }
  return all.sort((a, b) => new Date(a.exit_time) - new Date(b.exit_time)); // oldest first inside a day
}

export default function Calendar() {
  const { user } = useAuth();
  const tz = user.timezone;
  const today = DateTime.now().setZone(tz);
  const nowMonth = today.toFormat("yyyy-LL");

  const [month, setMonth] = useState(nowMonth);
  const [days, setDays] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dayTrades, setDayTrades] = useState([]);
  const [strategies, setStrategies] = useState([]);
  const [open, setOpen] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [height, setHeight] = useState(null);
  const [calHeight, setCalHeight] = useState(null);
  const wrapRef = useRef(null);
  const calRef = useRef(null);

  const names = useMemo(() => Object.fromEntries(strategies.map((s) => [s.id, s.name])), [strategies]);
  const monthDate = DateTime.fromISO(`${month}-01`);
  const todayDay = month === nowMonth ? today.day : month < nowMonth ? 99 : 0;

  // on large screens the page fills the free height below the navbar (never less than 560px)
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
  }, []);

  useEffect(() => {
    getStrategiesApi().then(setStrategies).catch(() => {});
  }, []);

  // the side panel may grow with its trades, but never taller than the calendar
  useEffect(() => {
    const el = calRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCalHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // month data; also picks the last trading day when nothing valid is selected
  useEffect(() => {
    let stale = false;
    setLoading(true);
    setError("");
    getCalendarApi(month)
      .then((c) => {
        if (stale) return;
        const list = c?.days ?? [];
        setDays(list);
        const nums = list.map(dayNum);
        setSelected((prev) => (prev && nums.includes(prev) ? prev : nums.length ? Math.max(...nums) : null));
      })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [month, refresh]);

  const ymd = selected ? `${month}-${String(selected).padStart(2, "0")}` : null;

  // every trade of the selected day ("to" is exclusive, so we send the next day)
  useEffect(() => {
    if (!ymd) return setDayTrades([]);
    let stale = false;
    fetchDay(dayStartUtc(ymd, tz), dayStartUtc(ymd, tz, 1))
      .then((list) => !stale && setDayTrades(list))
      .catch((e) => !stale && setError(e.message));
    return () => { stale = true; };
  }, [ymd, tz, refresh]);

  const shift = (n) => {
    setSelected(null);
    setDayTrades([]);
    setMonth(monthDate.plus({ months: n }).toFormat("yyyy-LL"));
  };

  const net = days.reduce((s, d) => s + Number(d.total), 0);
  const green = days.filter((d) => Number(d.total) > 0).length;
  const red = days.filter((d) => Number(d.total) < 0).length;
  const sel = days.find((d) => dayNum(d) === selected);

  const selTotal = sel ? Number(sel.total) : 0;
  const wins = dayTrades.filter((t) => Number(t.pnl_amount) > 0).length;
  const totalR = dayTrades.reduce((s, t) => s + (Number(t.result_r) || 0), 0);
  const selDate = ymd ? DateTime.fromISO(ymd) : null;
  const fitted = !!height;

  return (
    <div
      ref={wrapRef}
      style={fitted ? { height } : undefined}
      className={`${fitted ? "flex flex-col" : ""} ${loading ? "opacity-60 transition" : "transition"}`}
    >
      <div className="mb-4 flex shrink-0 flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => shift(-1)} className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-bold">‹</button>
          <h1 className="text-2xl font-extrabold sm:text-4xl">{monthDate.toFormat("LLLL yyyy")}</h1>
          <button
            onClick={() => shift(1)}
            disabled={month >= nowMonth}
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-bold disabled:opacity-30"
          >
            ›
          </button>
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-lilac px-3 py-1">Net {money(net)}</span>
          <span className="rounded-full bg-mint px-3 py-1">{green} green {green === 1 ? "day" : "days"}</span>
          <span className="rounded-full bg-blush px-3 py-1">{red} red {red === 1 ? "day" : "days"}</span>
        </div>
      </div>

      {error && <p className="mb-3 shrink-0 font-bold text-red-700">{error}</p>}

      <div className={`grid gap-6 lg:grid-cols-[1fr_390px] ${fitted ? "min-h-0 flex-1 grid-rows-[minmax(0,1fr)]" : "items-start"}`}>
        <section ref={calRef} className="flex min-h-0 min-w-0 flex-col rounded-3xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0_#14141f]">
          <div className="min-h-0 flex-1">
            <MonthGrid
              month={month}
              days={days}
              selected={selected}
              onSelect={(d, n) => setSelected(n)}
              todayDay={todayDay}
              fill={fitted}
              big={!fitted}
              showCount
            />
          </div>
          <div className="mt-4 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 text-xs font-bold text-ink/60">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-mint ring-1 ring-green-700/40" /> Profit</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-blush ring-1 ring-red-700/40" /> Loss</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-[#e3e5f1] ring-1 ring-ink/20" /> Breakeven / no trades</span>
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded border border-dashed border-ink/40" /> Still to come</span>
            <span className="flex items-center gap-1.5"><i className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[8px] text-white">5</i> Today</span>
          </div>
        </section>

        {/* as tall as its content, up to the height of the calendar, then the list scrolls */}
        <aside
          className={`flex min-w-0 flex-col overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-[6px_6px_0_#14141f] ${fitted ? "self-start" : ""}`}
          style={fitted && calHeight ? { maxHeight: calHeight } : undefined}
        >
          {!ymd || !sel ? (
            <p className="p-6 text-ink/60">No trades this month yet.</p>
          ) : (
            <>
              <div className={`shrink-0 border-b-2 border-ink p-5 ${headBg(selTotal)}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border-2 border-ink/15 bg-white/70 px-3 py-1 text-xs font-extrabold uppercase tracking-wide">
                    {selDate.toFormat("cccc")}
                  </span>
                  <span className="text-sm font-bold text-ink/70">{selDate.toFormat("d LLL yyyy")}</span>
                </div>
                <p className={`mt-3 text-6xl font-extrabold ${tone(selTotal)}`}>{money(selTotal)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={chip}>{dayTrades.length} {dayTrades.length === 1 ? "trade" : "trades"}</span>
                  <span className={chip}>{wins}/{dayTrades.length} wins</span>
                  <span className={`${chip} ${tone(totalR)}`}>
                    {totalR > 0 ? "+" : ""}{totalR.toFixed(1)}R
                  </span>
                </div>
              </div>

              <div className="max-h-96 min-h-0 flex-1 space-y-3 overflow-y-auto p-4 lg:max-h-none">
                {dayTrades.map((t) => {
                  const pnl = Number(t.pnl_amount);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setOpen(t)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink/15 bg-mist/60 p-4 text-left transition hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_#14141f]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <b className="text-lg">{t.pair}</b>
                          <span className={dirPill(t.direction)}>{t.direction}</span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 text-sm font-bold text-ink/60">
                          <span className="truncate">{names[t.strategy_id] ?? "-"}</span>
                          <span className="shrink-0">· {fmtTime(t.exit_time, tz)}</span>
                        </p>
                        <span
                          className={`mt-2 inline-block rounded-md border px-2 py-0.5 text-xs font-bold ${
                            t.followed_strategy ? "border-brand/30 bg-lilac" : "border-ink/20 bg-sun"
                          }`}
                        >
                          {t.followed_strategy ? "✓ Followed plan" : "! Skipped plan"}
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`text-xl font-extrabold ${tone(pnl)}`}>{money(pnl)}</p>
                        <p className={`font-bold ${tone(pnl)}`}>{fmtR(t.result_r)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="shrink-0 border-t-2 border-ink/15 p-4">
                <Link
                  to={`/trades?from=${ymd}&to=${ymd}`}
                  className="block rounded-full bg-ink py-3 text-center font-bold text-white"
                >
                  Open full trade cards →
                </Link>
              </div>
            </>
          )}
        </aside>
      </div>

      {open && (
        <TradeModal
          trade={open}
          strategyName={names[open.strategy_id]}
          onClose={() => setOpen(null)}
          onDeleted={() => {
            setOpen(null);
            setRefresh((r) => r + 1); // reload the month and the day
          }}
        />
      )}
    </div>
  );
}