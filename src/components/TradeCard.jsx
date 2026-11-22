import { useAuth } from "../context/AuthContext";
import { money, fmtR, fmtCardDate } from "../utils/format";

export const dirPill = (d) =>
  `rounded-full px-2 py-0.5 text-xs font-bold ${d === "long" ? "bg-mint text-green-900" : "bg-blush text-red-900"}`;

export default function TradeCard({ trade, strategyName, onOpen }) {
  const { user } = useAuth();
  const pnl = Number(trade.pnl_amount);
  const win = pnl > 0;
  const loss = pnl < 0;
  const tone = win ? "text-green-800" : loss ? "text-red-800" : "";

  return (
    <button
      onClick={onOpen}
      className="flex h-full flex-col justify-start overflow-hidden rounded-3xl border-2 border-ink bg-white text-left shadow-[4px_4px_0_#14141f] transition hover:-translate-y-0.5"
    >
      <div className="h-36 w-full shrink-0 overflow-hidden">
        {trade.screenshot_url ? (
          <img src={trade.screenshot_url} alt="" loading="lazy" className="h-full w-full object-cover object-center" />
        ) : (
          <div className={`grid h-full w-full place-items-center text-sm font-bold text-ink/40 ${win ? "bg-mint" : loss ? "bg-blush" : "bg-mist"}`}>
            No screenshot
          </div>
        )}
      </div>

      <div className="flex w-full flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <b className="text-lg">{trade.pair}</b>
          <span className={dirPill(trade.direction)}>{trade.direction}</span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-ink/60">
          <span
            title={strategyName}
            className="min-w-0 max-w-[55%] truncate rounded-full bg-mist px-2 py-0.5 font-bold"
          >
            {strategyName ?? "-"}
          </span>
          <span className="shrink-0 whitespace-nowrap">{fmtCardDate(trade.exit_time, user.timezone)}</span>
        </div>

        <div className="mt-3 flex items-end justify-between border-t-2 border-dashed border-ink/15 pt-3">
          <div>
            <p className="text-[10px] font-bold uppercase text-ink/50">Risk:reward</p>
            <p className={`font-extrabold ${tone}`}>{fmtR(trade.result_r)}</p>
          </div>
          <p className={`text-2xl font-extrabold ${tone}`}>{money(pnl)}</p>
        </div>

        <span className={`mt-3 w-fit rounded-full px-2 py-0.5 text-xs font-bold ${trade.followed_strategy ? "bg-lilac" : "bg-sun"}`}>
          {trade.followed_strategy ? "Followed" : "Skipped"}
        </span>
      </div>
    </button>
  );
}