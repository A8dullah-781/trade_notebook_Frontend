import { useEffect, useMemo, useRef, useState } from "react";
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
  const [calHeight, setCalHeight] = useState(null);
  const calRef = useRef(null);

  const names = useMemo(() => Object.fromEntries(strategies.map((s) => [s.id, s.name])), [strategies]);
  const monthDate = DateTime.fromISO(`${month}-01`);
  const todayDay = month === nowMonth ? today.day : month < nowMonth ? 99 : 0;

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

  const chip = "rounded-full px-3 py-1 text-sm font-bold";

  return (
    <div className={loading ? "opacity-60 transition" : "transition"}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => shift(-1)} className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-bold">‹</button>
          <h1 className="text-4xl font-extrabold">{monthDate.toFormat("LLLL yyyy")}</h1>
          <button
            onClick={() => shift(1)}
            disabled={month >= nowMonth}
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-bold disabled:opacity-30"
          >
            ›
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className={`${chip} bg-lilac`}>Net {money(net)}</span>
          <span className={`${chip} bg-mint`}>{green} green {green === 1 ? "day" : "days"}</span>
          <span className={`${chip} bg-blush`}>{red} red {red === 1 ? "day" : "days"}</span>
        </div>
      </div>

      {error && <p className="mb-4 font-bold text-red-700">{error}</p>}

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <section ref={calRef} className="min-w-0 rounded-3xl border-2 border-ink bg-white p-5">
          <MonthGrid month={month} days={days} selected={selected} onSelect={(d, n) => setSelected(n)} todayDay={todayDay} />
          <p className="mt-4 text-xs text-ink/50">
            Green profit · pink loss · grey breakeven or no trades · dashed days are still to come. Click a day to see its trades.
          </p>
        </section>

        {/* as tall as its content, up to the height of the calendar, then the list scrolls */}
        <aside
          className="flex min-w-0 flex-col rounded-3xl border-2 border-ink bg-white p-5 shadow-[6px_6px_0_#14141f]"
          style={calHeight ? { maxHeight: calHeight } : undefined}
        >
          {!ymd || !sel ? (
            <p className="text-ink/60">No trades this month yet.</p>
          ) : (
            <>
              <div className="shrink-0">
                <p className="text-xs font-bold uppercase text-ink/60">Selected day</p>
                <h2 className="text-2xl font-extrabold">{DateTime.fromISO(ymd).toFormat("ccc, d LLL")}</h2>
                <p className={`text-5xl font-extrabold ${tone(Number(sel.total))}`}>
                  {money(sel.total)}
                  <span className="ml-2 text-sm font-bold text-ink/60">
                    {dayTrades.length} {dayTrades.length === 1 ? "trade" : "trades"}
                  </span>
                </p>
              </div>

              <div className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
                {dayTrades.map((t) => {
                  const pnl = Number(t.pnl_amount);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setOpen(t)}
                      className="flex w-full items-center justify-between gap-3 border-b-2 border-dashed border-ink/15 py-3 text-left transition hover:bg-mist"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <b>{t.pair}</b>
                          <span className={dirPill(t.direction)}>{t.direction}</span>
                        </div>
                        <p className="mt-1 flex items-center gap-2 text-xs text-ink/60">
                          <span className="truncate">{names[t.strategy_id] ?? "-"}</span>
                          <span className="shrink-0">· {fmtTime(t.exit_time, tz)}</span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${t.followed_strategy ? "bg-lilac" : "bg-sun"}`}>
                            {t.followed_strategy ? "Followed" : "Skipped"}
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className={`font-extrabold ${tone(pnl)}`}>{money(pnl)}</p>
                        <p className={`text-xs font-bold ${tone(pnl)}`}>{fmtR(t.result_r)}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Link
                to={`/trades?from=${ymd}&to=${ymd}`}
                className="mt-4 inline-block w-fit shrink-0 rounded-full border-2 border-ink bg-ink px-5 py-2 font-bold text-white"
              >
                Open full trade cards
              </Link>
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