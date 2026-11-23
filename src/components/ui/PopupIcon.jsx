export default function PopupIcon({ type }) {
  if (type === "mail") {
    return (
      <svg viewBox="0 0 64 48" className="mx-auto mb-3 h-12 w-16">
        <rect x="3" y="3" width="58" height="42" rx="8" fill="#ffe27a" stroke="#14141f" strokeWidth="3" />
        <path d="M6 10 L32 30 L58 10" fill="none" stroke="#14141f" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    );
  }
  const ok = type === "ok";
  return (
    <span
      className={`mx-auto mb-3 grid h-16 w-16 place-items-center rounded-full border-2 ${
        ok ? "border-green-700 bg-mint text-green-800" : "border-red-700 bg-blush text-red-800"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {ok ? <path d="M5 12l5 5L19 7" /> : <path d="M6 6l12 12M18 6L6 18" />}
      </svg>
    </span>
  );
}