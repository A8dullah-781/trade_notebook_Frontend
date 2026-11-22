export function previewTrade({ direction, entry, exit, stop, tp }) {
  if ([entry, exit, stop, tp].some((v) => v === "" || !Number.isFinite(+v))) return null;
  const [e, x, s, t] = [+entry, +exit, +stop, +tp];
  const sign = direction === "long" ? 1 : -1;
  const risk = (e - s) * sign;
  const move = (x - e) * sign;
  return {
    outcome: move === 0 ? "Breakeven" : move > 0 ? "Win" : "Loss",
    plannedRr: risk > 0 ? ((t - e) * sign) / risk : null,
    resultR: risk > 0 ? move / risk : null,
  };
}