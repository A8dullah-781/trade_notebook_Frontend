export default function Field({ label, className = "", ...props }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60">{label}</span>
      <input
        {...props}
        className={`w-full rounded-2xl border-2 border-ink bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand ${className}`}
      />
    </label>
  );
}