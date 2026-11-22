import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toInputDateTime } from "../utils/format";
import TradeForm from "../components/TradeForm";

export default function EditTrade() {
  const { state } = useLocation();
  const { user } = useAuth();
  const t = state?.trade;

  if (!t) return <Navigate to="/trades" replace />; // opened directly or refreshed

  const initial = {
    pair: t.pair,
    direction: t.direction,
    entry_time: toInputDateTime(t.entry_time, user.timezone),
    exit_time: toInputDateTime(t.exit_time, user.timezone),
    entry_price: String(Number(t.entry_price)),
    exit_price: String(Number(t.exit_price)),
    stop_loss: String(Number(t.stop_loss)),
    take_profit: String(Number(t.take_profit)),
    amount: String(Math.abs(Number(t.pnl_amount))),
    notes: t.notes ?? "",
    strategy_id: t.strategy_id,
    followed: !!t.followed_strategy,
    screenshot_url: t.screenshot_url ?? null,
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold">Edit trade</h1>
      <p className="mb-6 text-ink/60">Change anything. Win/loss and R are recalculated when you save.</p>
      <TradeForm mode="edit" initial={initial} tradeId={t.id} />
    </>
  );
}