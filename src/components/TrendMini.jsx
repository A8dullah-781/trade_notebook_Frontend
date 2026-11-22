export default function TrendMini({ direction }) {
  const up = String(direction).toLowerCase() === "long";
  const pts = up ? "3,23 11,18 17,21 25,12 33,15 41,5" : "3,5 11,10 17,7 25,16 33,13 41,23";
  return (
    <svg viewBox="0 0 44 28" className="h-7 w-11 shrink-0 rounded-md bg-mist">
      <polyline points={pts} fill="none" stroke="#4f31e0" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}