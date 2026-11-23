const TILT = ""; // set to "-rotate-2" if you want the yellow badge slightly tilted

export default function Logo({ className = "text-2xl" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-bold tracking-tight ${className}`}>
      <span>trade</span>
      <span className={`inline-block rounded-lg bg-sun px-2 py-0.5 leading-none text-ink ${TILT}`}>notebook</span>
    </span>
  );
}