import { useEffect, useState } from "react";
import { searchPairsApi } from "../api/pairs";

export default function PairPicker({ onSelect, initial = "" }) {
  const [text, setText] = useState(initial);
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    let stale = false;
    const t = setTimeout(() => {
      searchPairsApi(text)
        .then((r) => !stale && setList(r))
        .catch(() => !stale && setList([]));
    }, 250);
    return () => {
      stale = true; // ignore slow, out-of-order responses
      clearTimeout(t);
    };
  }, [text, open]);

  return (
    <div className="relative mb-4">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60">Pair</span>
      <input
        value={text}
        placeholder="EUR, XAU, NAS..."
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setText(e.target.value);
          onSelect(""); // typing again cancels the previous pick
          setOpen(true);
        }}
        className="w-full rounded-2xl border-2 border-ink bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand"
      />
      {open && list.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_#14141f]">
          {list.map((p) => (
            <li
              key={p.symbol}
              onMouseDown={(e) => {
                e.preventDefault(); // keeps the input from blurring before the click lands
                setText(p.symbol);
                onSelect(p.symbol);
                setOpen(false);
              }}
              className="flex cursor-pointer justify-between px-4 py-2 hover:bg-lilac"
            >
              <b>{p.symbol}</b>
              <span className="text-sm text-ink/60">{p.name}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-1 text-xs text-ink/50">Pick from the list. Names come from a built-in pair list.</p>
    </div>
  );
}