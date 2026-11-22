import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getTradesApi } from "../api/trades";
import { getStrategiesApi } from "../api/strategies";
import { dayStartUtc, money } from "../utils/format";
import TradeCard from "../components/TradeCard";
import TradeModal from "../components/TradeModal";

const PAGE_SIZE = 20;
const input = "rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm outline-none";

// newest exit time first, newest id first when times are equal
const newestFirst = (a, b) =>
  new Date(b.exit_time) - new Date(a.exit_time) || Number(b.id) - Number(a.id);

export default function Trades() {
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const [filters, setFilters] = useState({
    pair: "",
    range: "",
    from: sp.get("from") ?? "",
    to: sp.get("to") ?? "",
  });
  const [trades, setTrades] = useState([]);
  const [pairs, setPairs] = useState([]);
  const [strategies, setStrategies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);

  const names = useMemo(() => Object.fromEntries(strategies.map((s) => [s.id, s.name])), [strategies]);

  useEffect(() => {
    getStrategiesApi().then(setStrategies).catch(() => {});
  }, []);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    setError("");

    const params = { pair: filters.pair, range: filters.range, page };
    if (filters.from) params.from = dayStartUtc(filters.from, user.timezone);
    if (filters.to) params.to = dayStartUtc(filters.to, user.timezone, 1); // "to" is exclusive, so send the next day

    getTradesApi(params)
      .then((data) => {
        if (stale) return;
        setTrades((prev) => {
          const merged = page === 1 ? data.trades : [...prev, ...data.trades];
          const unique = [...new Map(merged.map((t) => [t.id, t])).values()];
          return unique.sort(newestFirst);
        });
        if (!filters.pair) setPairs(data.pairs ?? []);
        setHasMore(data.trades.length === PAGE_SIZE);
      })
      .catch((e) => !stale && setError(e.message))
      .finally(() => !stale && setLoading(false));

    return () => { stale = true; };
  }, [filters, page, user.timezone]);

  const change = (patch) => {
    setPage(1);
    setFilters((f) => ({ ...f, ...patch }));
  };

  const net = trades.reduce((sum, t) => sum + Number(t.pnl_amount), 0);

  const rangeBtn = (value, text) => (
    <button
      key={text}
      onClick={() => change({ range: value, from: "", to: "" })}
      className={`rounded-full px-4 py-1.5 text-sm font-bold ${filters.range === value && !filters.from && !filters.to ? "bg-sun" : ""}`}
    >
      {text}
    </button>
  );

  return (
    <>
      <h1 className="text-4xl font-extrabold">Trades</h1>
      <p className="mb-5 text-ink/60">
        {trades.length} trades loaded · <b className={net < 0 ? "text-red-800" : "text-green-800"}>{money(net)}</b> · latest first · click a card to open it
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select value={filters.pair} onChange={(e) => change({ pair: e.target.value })} className={input}>
          <option value="">All pairs</option>
          {pairs.map((p) => <option key={typeof p === "string" ? p : p.symbol ?? p.pair}>{typeof p === "string" ? p : p.symbol ?? p.pair}</option>)}
        </select>

        <div className="flex rounded-full border-2 border-ink bg-white p-1">
          {rangeBtn("", "All")}
          {rangeBtn("week", "Last week")}
          {rangeBtn("month", "Last month")}
        </div>

        <label className="flex items-center gap-2 text-sm font-bold">
          From
          <input type="date" value={filters.from} onChange={(e) => change({ from: e.target.value, range: "" })} className={input} />
        </label>
        <label className="flex items-center gap-2 text-sm font-bold">
          To
          <input type="date" value={filters.to} onChange={(e) => change({ to: e.target.value, range: "" })} className={input} />
        </label>
      </div>

      {error && <p className="mb-4 font-bold text-red-700">{error}</p>}

      {!loading && !error && trades.length === 0 && (
        <p className="rounded-3xl border-2 border-dashed border-ink p-10 text-center text-ink/60">
          No trades here yet. Try another filter, or log your first trade.
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {trades.map((t) => (
          <TradeCard key={t.id} trade={t} strategyName={names[t.strategy_id]} onOpen={() => setSelected(t)} />
        ))}
      </div>

      {loading && <p className="mt-6 text-center text-ink/60">Loading...</p>}

      {hasMore && !loading && (
        <div className="mt-6 text-center">
          <button onClick={() => setPage((p) => p + 1)} className="rounded-full border-2 border-ink bg-white px-6 py-2 font-bold">
            Load more
          </button>
        </div>
      )}

      {selected && (
        <TradeModal
          trade={selected}
          strategyName={names[selected.strategy_id]}
          onClose={() => setSelected(null)}
          onDeleted={(id) => {
            setTrades((list) => list.filter((t) => t.id !== id));
            setSelected(null);
          }}
        />
      )}
    </>
  );
}