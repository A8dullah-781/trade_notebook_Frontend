import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { addTradeApi, updateTradeApi, uploadScreenshotApi, deleteScreenshotApi } from "../api/trades";
import { getStrategiesApi, addStrategyApi, deleteStrategyApi } from "../api/strategies";
import { previewTrade } from "../utils/previewTrade.js";
import PairPicker from "./PairPicker";
import TimezonePicker from "./TimezonePicker";
import StrategyPicker from "./StrategyPicker";
import Field from "./ui/Field";
import Button from "./ui/Button";
import DateTimePicker from "./DateTimePicker";


const box = "w-full rounded-2xl border-2 border-ink bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand";
const label = "mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60";
const MAX_IMG = 5 * 1024 * 1024;

const EMPTY = {
  pair: "", direction: "long", entry_time: "", exit_time: "", entry_price: "", exit_price: "",
  stop_loss: "", take_profit: "", amount: "", notes: "", strategy_id: "", followed: true, screenshot_url: null,
};

function Toggle({ value, options, onChange }) {
  return (
    <div className="flex overflow-hidden rounded-2xl border-2 border-ink">
      {options.map(([v, text]) => (
        <button
          type="button"
          key={text}
          onClick={() => onChange(v)}
          className={`flex-1 py-3 font-bold ${value === v ? "bg-lilac" : "bg-white"}`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function TradeForm({ mode = "create", initial = EMPTY, tradeId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const edit = mode === "edit";

  const [pair, setPair] = useState(initial.pair);
  const [direction, setDirection] = useState(initial.direction);
  const [f, setF] = useState({
    entry_time: initial.entry_time, exit_time: initial.exit_time,
    entry_price: initial.entry_price, exit_price: initial.exit_price,
    stop_loss: initial.stop_loss, take_profit: initial.take_profit,
    amount: initial.amount, notes: initial.notes,
  });
  const [tzMode, setTzMode] = useState("mine");
  const [otherTz, setOtherTz] = useState("");
  const [strategies, setStrategies] = useState([]);
  const [strategyId, setStrategyId] = useState(String(initial.strategy_id ?? ""));
  const [newStrategy, setNewStrategy] = useState("");
  const [followed, setFollowed] = useState(initial.followed);
  const [file, setFile] = useState(null);
  const [removeShot, setRemoveShot] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [savedNoImg, setSavedNoImg] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const tz = tzMode === "mine" ? user.timezone : tzMode === "utc" ? "UTC" : otherTz;

  useEffect(() => {
    getStrategiesApi().then((s) => {
      setStrategies(s);
      if (!strategyId && s[0]) setStrategyId(String(s[0].id));
    });
  }, []);

  const pickFile = (fl) => {
    if (!fl) return;
    if (!["image/png", "image/jpeg"].includes(fl.type)) return setError("Screenshot must be PNG or JPG");
    if (fl.size > MAX_IMG) return setError("Screenshot must be 5 MB or less");
    setError("");
    setFile(fl);
  };

  useEffect(() => {
    const onPaste = (e) => pickFile([...(e.clipboardData?.files ?? [])][0]);
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, []);

  const imgUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => imgUrl && URL.revokeObjectURL(imgUrl), [imgUrl]);

  const addStrategy = async () => {
    if (!newStrategy.trim()) return;
    try {
      await addStrategyApi(newStrategy.trim());
      const s = await getStrategiesApi();
      setStrategies(s);
      setStrategyId(String(s.find((x) => x.name === newStrategy.trim())?.id ?? strategyId));
      setNewStrategy("");
      setError("");
    } catch (e) {
      setError(e.message);
    }
  };

  const removeStrategy = async (id) => {
    if (strategies.length <= 1) throw new Error("Keep at least one strategy");
    await deleteStrategyApi(id);
    const s = await getStrategiesApi();
    setStrategies(s);
    if (String(id) === strategyId) setStrategyId(String(s[0]?.id ?? ""));
  };

  const prev = previewTrade({ direction, entry: f.entry_price, exit: f.exit_price, stop: f.stop_loss, tp: f.take_profit });
  const strategyName = strategies.find((s) => String(s.id) === strategyId)?.name;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!pair) return setError("Pick a pair from the list");
    if (!f.entry_time || !f.exit_time) return setError("Pick the entry and exit time");
    if (!strategyId) return setError("Pick a strategy");
    if (tzMode === "other" && !otherTz) return setError("Pick a timezone from the list");
    setBusy(true);
    try {
      const body = {
        pair,
        direction,
        entry_time: f.entry_time,
        exit_time: f.exit_time,
        tz,
        entry_price: Number(f.entry_price),
        exit_price: Number(f.exit_price),
        stop_loss: Number(f.stop_loss),
        take_profit: Number(f.take_profit),
        amount: Number(f.amount),
        strategy_id: Number(strategyId),
        followed_strategy: followed,
      };
      if (edit) body.notes = f.notes.trim() || null; // null clears the notes
      else if (f.notes.trim()) body.notes = f.notes.trim();

      const data = edit ? await updateTradeApi(tradeId, body) : await addTradeApi(body);
      const id = edit ? tradeId : data?.id ?? data?.trade?.id;

      try {
        if (file) await uploadScreenshotApi(id, file); // replaces the old one on the server
        else if (edit && removeShot) await deleteScreenshotApi(id);
      } catch (err) {
        setSavedNoImg(true);
        setError(`Trade saved, but the screenshot failed: ${err.message}`);
        return;
      }
      navigate(edit ? -1 : "/trades");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const amountShown = prev && f.amount !== "" ? (prev.outcome === "Loss" ? "-" : prev.outcome === "Win" ? "+" : "") + "$" + f.amount : "$0";
  const currentShot = edit && initial.screenshot_url && !removeShot && !file ? initial.screenshot_url : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <form onSubmit={submit} className="rounded-3xl border-2 border-ink bg-white p-6">
        <div className="grid gap-x-4 md:grid-cols-2">
          <PairPicker onSelect={setPair} initial={initial.pair} />
          <div className="mb-4">
            <span className={label}>Direction</span>
            <Toggle value={direction} onChange={setDirection} options={[["long", "Long"], ["short", "Short"]]} />
          </div>
          <DateTimePicker label="Entry time" value={f.entry_time} onChange={(v) => setF((s) => ({ ...s, entry_time: v }))} />
<DateTimePicker label="Exit time" value={f.exit_time} onChange={(v) => setF((s) => ({ ...s, exit_time: v }))} />
        </div>

        <div className="mb-4 rounded-2xl border-2 border-dashed border-ink bg-mist p-4">
          <span className={label}>Times entered in</span>
          <div className="flex flex-wrap gap-3">
            <select
              value={tzMode}
              onChange={(e) => { setTzMode(e.target.value); setOtherTz(""); }}
              className={`${box} !w-auto`}
            >
              <option value="mine">My timezone ({user.timezone})</option>
              <option value="utc">UTC</option>
              <option value="other">Another timezone / broker time</option>
            </select>
            {tzMode === "other" && <TimezonePicker value={otherTz} onChange={setOtherTz} />}
          </div>
          <p className="mt-2 text-xs text-ink/50">
            {edit ? "Times above are shown in your timezone. " : ""}Saved as UTC. Shown in your timezone.
          </p>
        </div>

        <div className="grid gap-x-4 md:grid-cols-2">
          <Field label="Entry price" type="number" step="any" value={f.entry_price} onChange={set("entry_price")} required />
          <Field label="Exit price" type="number" step="any" value={f.exit_price} onChange={set("exit_price")} required />
          <Field label="Stop loss" type="number" step="any" value={f.stop_loss} onChange={set("stop_loss")} required />
          <Field label="Take profit" type="number" step="any" value={f.take_profit} onChange={set("take_profit")} required />
        </div>

        <Field label="Amount ($)" type="number" step="0.01" min="0" value={f.amount} onChange={set("amount")} required />
        <p className="-mt-3 mb-4 text-xs text-ink/50">Type the amount only. We set profit or loss from your prices.</p>

        <div className="grid gap-x-4 md:grid-cols-2">
          <div className="mb-4 min-w-0">
            <span className={label}>Strategy</span>
            <StrategyPicker strategies={strategies} value={strategyId} onSelect={setStrategyId} onDelete={removeStrategy} />
            <div className="mt-2 flex gap-2">
              <input value={newStrategy} onChange={(e) => setNewStrategy(e.target.value)} maxLength={50} placeholder="New strategy" className={`${box} !py-2`} />
              <button type="button" onClick={addStrategy} className="rounded-2xl border-2 border-ink bg-sun px-4 font-bold">Add</button>
            </div>
          </div>
          <div className="mb-4">
            <span className={label}>Followed your strategy?</span>
            <Toggle value={followed} onChange={setFollowed} options={[[true, "Yes"], [false, "No"]]} />
          </div>
        </div>

        <label className="mb-4 block">
          <span className={label}>Notes</span>
          <textarea value={f.notes} onChange={set("notes")} maxLength={1000} rows={4} className={box} />
          <span className="text-xs text-ink/50">Optional. {f.notes.length}/1000</span>
        </label>

        <div className="mb-6">
          <span className={label}>Chart screenshot</span>
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files[0]); }}
            className="rounded-2xl border-2 border-dashed border-ink bg-mist p-5 text-center"
          >
            {imgUrl || currentShot ? (
              <>
                <img src={imgUrl || currentShot} alt="" className="mx-auto max-h-48 rounded-xl" />
                <div className="mt-2 flex justify-center gap-4 text-sm font-bold">
                  <label className="cursor-pointer underline">
                    Replace
                    <input type="file" accept="image/png,image/jpeg" hidden onChange={(e) => pickFile(e.target.files[0])} />
                  </label>
                  <button
                    type="button"
                    onClick={() => (file ? setFile(null) : setRemoveShot(true))}
                    className="text-red-700 underline"
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="font-bold">Drop your chart here</p>
                <p className="mb-3 text-xs text-ink/50">PNG or JPG, up to 5 MB, or paste from clipboard</p>
                <label className="cursor-pointer rounded-full border-2 border-ink bg-sun px-4 py-2 text-sm font-bold">
                  Choose file
                  <input type="file" accept="image/png,image/jpeg" hidden onChange={(e) => pickFile(e.target.files[0])} />
                </label>
                {removeShot && <p className="mt-2 text-xs text-ink/50">The current screenshot will be removed when you save.</p>}
              </>
            )}
          </div>
        </div>

        {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
        {savedNoImg ? (
          <Link to="/trades"><Button type="button">Go to trades</Button></Link>
        ) : (
          <div className="flex gap-3">
            <Button disabled={busy}>{busy ? "Saving..." : edit ? "Save changes" : "Save trade"}</Button>
            <Button type="button" variant="ghost" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        )}
      </form>

      <aside className="h-fit rounded-3xl border-2 border-ink bg-brand p-6 text-white shadow-[6px_6px_0_#14141f] lg:sticky lg:top-6">
        <p className="text-xs font-bold tracking-wide opacity-80">AUTO-CALCULATED</p>
        <p className="mt-1 text-xl font-extrabold">{pair || "Pair"} <span className="rounded-md bg-mint px-2 text-xs text-ink">{direction}</span></p>
        <p className="my-2 text-6xl font-extrabold text-sun">{amountShown}</p>
        {prev && <span className="rounded-full bg-mint px-3 py-1 text-xs font-bold text-ink">{prev.outcome}</span>}
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between"><dt>Planned risk:reward</dt><dd className="font-bold">{prev?.plannedRr != null ? `1 : ${prev.plannedRr.toFixed(1)}` : "N/A"}</dd></div>
          <div className="flex justify-between"><dt>Result in R</dt><dd className="font-bold">{prev?.resultR != null ? `${prev.resultR >= 0 ? "+" : ""}${prev.resultR.toFixed(1)}R` : "N/A"}</dd></div>
          <div className="flex justify-between"><dt>Strategy</dt><dd className="font-bold">{strategyName || "-"}</dd></div>
          <div className="flex justify-between"><dt>Followed strategy</dt><dd className="font-bold">{followed ? "Yes" : "No"}</dd></div>
        </dl>
        <p className="mt-4 text-xs opacity-70">Preview only. The server calculates the saved values.</p>
      </aside>
    </div>
  );
}