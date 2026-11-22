export default function Modal({ children, onClose, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-ink/60 p-4" onClick={onClose}>
      <div
        className={`w-full ${wide ? "max-w-4xl" : "max-w-md"} rounded-3xl border-2 border-ink bg-white p-8 shadow-[6px_6px_0_#14141f]`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}