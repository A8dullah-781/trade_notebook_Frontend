import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { deleteTradeApi } from "../api/trades";
import { money, fmtR, fmtDate, fmtTime } from "../utils/format";
import { dirPill } from "./TradeCard";
import Modal from "./ui/Modal";

const Row = ({ k, v }) => (
  <div className="flex justify-between border-b-2 border-dashed border-ink/15 py-1.5 text-sm">
    <span className="text-ink/60">{k}</span>
    <b>{v}</b>
  </div>
);

export default function TradeModal({ trade, strategyName, onClose, onDeleted }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const tz = user.timezone;
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pnl = Number(trade.pnl_amount);

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await deleteTradeApi(trade.id);
      onDeleted(trade.id);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Modal wide onClose={onClose}>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-3xl font-extrabold">{trade.pair}</h2>
          <span className={dirPill(trade.direction)}>{trade.direction}</span>
          {strategyName && <span className="rounded-full bg-mist px-2 py-0.5 text-xs font-bold">{strategyName}</span>}
          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${trade.followed_strategy ? "bg-lilac" : "bg-sun"}`}>
            {trade.followed_strategy ? "Followed" : "Skipped"}
          </span>
        </div>
        <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink font-bold">✕</button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-bold uppercase text-ink/60">Chart screenshot</p>
          {trade.screenshot_url ? (
            <a href={trade.screenshot_url} target="_blank" rel="noreferrer">
              <img src={trade.screenshot_url} alt="chart" className="w-full rounded-2xl border-2 border-ink" />
              <p className="mt-1 text-xs text-ink/50">Click the image to open it in a new tab.</p>
            </a>
          ) : (
            <div className="grid h-48 place-items-center rounded-2xl border-2 border-dashed border-ink bg-mist text-sm text-ink/50">
              No screenshot
            </div>
          )}
        </div>

        <div>
          <div className={`mb-3 flex items-center justify-between rounded-2xl border-2 border-ink px-4 py-3 ${pnl > 0 ? "bg-mint" : pnl < 0 ? "bg-blush" : "bg-mist"}`}>
            <span className="text-lg font-bold uppercase">P&L</span>
            <span className="text-3xl font-extrabold">{money(pnl)}</span>
          </div>
          <Row k="Date" v={`${fmtDate(trade.exit_time, tz)} (${tz})`} />
          <Row k="Entry time" v={fmtTime(trade.entry_time, tz)} />
          <Row k="Exit time" v={fmtTime(trade.exit_time, tz)} />
          <Row k="Entry price" v={Number(trade.entry_price)} />
          <Row k="Exit price" v={Number(trade.exit_price)} />
          <Row k="Stop loss" v={Number(trade.stop_loss)} />
          <Row k="Take profit" v={Number(trade.take_profit)} />
          <Row k="Planned risk:reward" v={trade.planned_rr != null ? `1 : ${Number(trade.planned_rr).toFixed(1)}` : "N/A"} />
          <Row k="Result in R" v={fmtR(trade.result_r)} />
          {trade.notes && (
            <div className="mt-3">
              <p className="mb-1 text-xs font-bold uppercase text-ink/60">Notes</p>
              <p className="whitespace-pre-wrap rounded-2xl border-2 border-ink p-3 text-sm">{trade.notes}</p>
            </div>
          )}
        </div>
      </div>

      {error && <p className="mt-4 text-sm font-bold text-red-700">{error}</p>}

      <div className="mt-6 flex flex-wrap justify-end gap-3">
        {confirm ? (
          <>
            <span className="self-center text-sm font-bold">Delete this trade for good?</span>
            <button onClick={() => setConfirm(false)} className="rounded-full border-2 border-ink px-5 py-2 font-bold">Keep it</button>
            <button onClick={remove} disabled={busy} className="rounded-full border-2 border-ink bg-blush px-5 py-2 font-bold text-red-900 disabled:opacity-60">
              {busy ? "Deleting..." : "Yes, delete"}
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => navigate(`/trades/${trade.id}/edit`, { state: { trade } })}
              className="rounded-full border-2 border-ink bg-brand px-5 py-2 font-bold text-white"
            >
              Edit trade
            </button>
            <button onClick={() => setConfirm(true)} className="rounded-full border-2 border-ink bg-blush px-5 py-2 font-bold text-red-900">
              Delete trade
            </button>
          </>
        )}
      </div>
    </Modal>
  );
}