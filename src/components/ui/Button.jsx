export default function Button({ variant = "primary", className = "", ...props }) {
  const styles =
    variant === "primary"
      ? "bg-brand text-white shadow-[0_4px_0_#14141f]"
      : "bg-white text-ink";
  return (
    <button
      {...props}
      className={`w-full rounded-full border-2 border-ink px-5 py-3 font-bold disabled:opacity-60 ${styles} ${className}`}
    />
  );
}