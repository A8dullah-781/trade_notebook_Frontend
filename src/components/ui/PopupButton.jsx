const styles = {
  primary: "bg-brand text-white shadow-[0_3px_0_#14141f]",
  ghost: "bg-white",
  danger: "bg-red-600 text-white shadow-[0_3px_0_#14141f]",
};

export default function PopupButton({ variant = "primary", className = "", ...props }) {
  return (
    <button
      {...props}
      className={`rounded-full border-2 border-ink px-5 py-2 text-sm font-bold disabled:opacity-60 ${styles[variant]} ${className}`}
    />
  );
}