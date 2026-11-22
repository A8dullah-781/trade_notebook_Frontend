import { useState } from "react";
import { getTimeZones } from "@vvo/tzdb";

const ZONES = getTimeZones().map((z) => ({
  name: z.name, // official name, this is what we send
  label: z.currentTimeFormat, // offset + readable name + cities
  search: [z.name, z.countryName, z.alternativeName, z.abbreviation, z.currentTimeFormat, ...z.mainCities, ...z.group]
    .join(" ")
    .toLowerCase(),
}));

export default function TimezonePicker({ value, onChange }) {
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  const q = text.trim().toLowerCase();
  const results = (q ? ZONES.filter((z) => z.search.includes(q)) : ZONES).slice(0, 8);

  return (
    <div className="relative min-w-72 flex-1">
      <input
        value={text}
        placeholder="Type Pakistan, Lahore, London, +03..."
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setText(e.target.value);
          onChange(""); // typing again cancels the previous pick
          setOpen(true);
        }}
        className="w-full rounded-2xl border-2 border-ink bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-2xl border-2 border-ink bg-white shadow-[4px_4px_0_#14141f]">
          {results.map((z) => (
            <li
              key={z.name}
              onMouseDown={(e) => {
                e.preventDefault();
                setText(z.name);
                onChange(z.name);
                setOpen(false);
              }}
              className="cursor-pointer px-4 py-2 text-sm hover:bg-lilac"
            >
              {z.label}
            </li>
          ))}
        </ul>
      )}
      {value && <p className="mt-1 text-xs text-ink/50">Using {value}</p>}
    </div>
  );
}