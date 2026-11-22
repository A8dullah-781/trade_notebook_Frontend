import { useCallback, useEffect, useState } from "react";
import { DateTime } from "luxon";
import { useAuth } from "../context/AuthContext";
import { getNotesApi, saveNoteApi, deleteNoteApi } from "../api/notes";
import { money } from "../utils/format";

const MAX = 1000;
const box = "w-full rounded-2xl border-2 border-ink bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-brand";
const label = "mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60";
const tone = (n) => (n > 0 ? "bg-mint text-green-900" : n < 0 ? "bg-blush text-red-900" : "bg-mist text-ink/70");

// the backend may name fields in snake_case or camelCase: take the first one that exists
const pick = (o, ...keys) => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
  return null;
};
const dateOf = (n) => String(pick(n, "note_date", "date", "noteDate")).slice(0, 10);
const didOf = (n) => pick(n, "did_today", "didToday") ?? "";
const nextOf = (n) => pick(n, "should_do_next", "shouldDoNext") ?? "";
const pnlOf = (n) => pick(n, "pnl", "total", "day_pnl", "dayPnl");

export default function General() {
  const { user } = useAuth();
  const today = DateTime.now().setZone(user.timezone);
  const todayYmd = today.toFormat("yyyy-LL-dd");
  const tomorrowYmd = today.plus({ days: 1 }).toFormat("yyyy-LL-dd");

  const [q, setQ] = useState("");
  const [notes, setNotes] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextBefore, setNextBefore] = useState(null);
  const [todayNote, setTodayNote] = useState(null);
  const [selected, setSelected] = useState(todayYmd);
  const [form, setForm] = useState({ did: "", next: "" });
  const [saved, setSaved] = useState({ did: "", next: "" });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const current = (list, ymd) => list.find((n) => dateOf(n) === ymd);

  const loadToday = useCallback(async () => {
    const d = await getNotesApi({ before: tomorrowYmd });
    setTodayNote(current(d.notes, todayYmd) ?? null);
    return d;
  }, [todayYmd, tomorrowYmd]);

  const loadList = useCallback(
    async (query) => {
      const d = await getNotesApi({ q: query });
      setNotes(d.notes);
      setHasMore(d.hasMore);
      setNextBefore(d.nextBefore);
    },
    []
  );

  useEffect(() => {
    loadToday().catch((e) => setError(e.message));
  }, [loadToday]);

  // search with a small delay
  useEffect(() => {
    const t = setTimeout(() => loadList(q.trim()).catch((e) => setError(e.message)), 300);
    return () => clearTimeout(t);
  }, [q, loadList]);

  const more = async () => {
    try {
      const d = await getNotesApi({ q: q.trim(), before: nextBefore });
      setNotes((list) => [...list, ...d.notes]);
      setHasMore(d.hasMore);
      setNextBefore(d.nextBefore);
    } catch (e) {
      setError(e.message);
    }
  };

  // what is in the editor follows the selected day
  const existing = selected === todayYmd ? todayNote : current(notes, selected) ?? current(notes.concat(todayNote ?? []), selected);
  useEffect(() => {
    const f = { did: existing ? didOf(existing) : "", next: existing ? nextOf(existing) : "" };
    setForm(f);
    setSaved(f);
    setStatus("");
    setError("");
  }, [selected, existing?.id, todayNote]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = form.did !== saved.did || form.next !== saved.next;
  const empty = !form.did.trim() && !form.next.trim();

  const refresh = async () => {
    await Promise.all([loadToday(), loadList(q.trim())]);
  };

  const save = async () => {
    setError("");
    setBusy(true);
    try {
      await saveNoteApi(selected, { did_today: form.did, should_do_next: form.next });
      await refresh();
      setSaved(form);
      setStatus("Saved");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const discard = () => {
    setForm(saved);
    setStatus("");
  };

  const remove = async () => {
    if (!window.confirm("Delete this note?")) return;
    setBusy(true);
    try {
      await deleteNoteApi(selected);
      await refresh();
      setForm({ did: "", next: "" });
      setSaved({ did: "", next: "" });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const heading = DateTime.fromISO(selected);
  const isToday = selected === todayYmd;

  return (
    <>
      <h1 className="text-4xl font-extrabold">General</h1>
      <p className="mb-6 text-ink/60">Your daily notes · days without a note don't show</p>

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="min-w-0">
          <button
            onClick={() => setSelected(todayYmd)}
            className={`mb-3 w-full rounded-2xl border-2 border-dashed border-ink bg-sun p-4 text-left ${isToday ? "outline outline-2 outline-ink" : ""}`}
          >
            <p className="text-xs font-bold uppercase">Today</p>
            <p className="text-2xl font-extrabold">{today.toFormat("d LLLL")}</p>
            <p className="text-sm">{todayNote ? "Note written" : "Writing now..."}</p>
          </button>

          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search notes"
            className="mb-3 w-full rounded-2xl border-2 border-ink bg-white px-4 py-2.5 outline-none"
          />

          <div className="space-y-3">
            {notes.length === 0 && <p className="text-sm text-ink/60">{q ? "No notes match." : "No notes yet."}</p>}
            {notes.map((n) => {
              const ymd = dateOf(n);
              const pnl = pnlOf(n);
              return (
                <button
                  key={ymd}
                  onClick={() => setSelected(ymd)}
                  className={`w-full rounded-2xl border-2 border-ink bg-white p-3 text-left transition hover:-translate-y-0.5 hover:shadow-[3px_3px_0_#14141f] ${
                    selected === ymd ? "outline outline-2 outline-ink" : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <b>{DateTime.fromISO(ymd).toFormat("ccc, d LLL")}</b>
                    {pnl !== null && <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone(Number(pnl))}`}>{money(pnl)}</span>}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink/60">{didOf(n) || nextOf(n)}</p>
                </button>
              );
            })}
            {hasMore && (
              <button onClick={more} className="w-full rounded-full border-2 border-ink bg-white py-2 font-bold">
                Load more
              </button>
            )}
          </div>
        </div>

        <section className="min-w-0 rounded-3xl border-2 border-ink bg-white p-6 shadow-[6px_6px_0_#14141f]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-ink/60">{isToday ? "Today's note" : "Note"}</p>
              <h2 className="text-4xl font-extrabold">{heading.toFormat("d LLLL")}</h2>
              <p className="text-sm text-ink/60">{heading.toFormat("cccc yyyy")}</p>
            </div>
            {(status || dirty) && (
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${dirty ? "bg-sun" : "bg-mint text-green-900"}`}>
                {dirty ? "Unsaved changes" : status}
              </span>
            )}
          </div>

          <label className="mt-5 block">
            <span className={label}>What I did today</span>
            <textarea value={form.did} onChange={(e) => setForm({ ...form, did: e.target.value })} maxLength={MAX} rows={5} className={box} />
            <span className="text-xs text-ink/50">{form.did.length}/{MAX}</span>
          </label>

          <label className="mt-3 block">
            <span className={label}>What I should do next</span>
            <textarea value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} maxLength={MAX} rows={5} className={box} />
            <span className="text-xs text-ink/50">{form.next.length}/{MAX}</span>
          </label>

          {error && <p className="mt-3 text-sm font-bold text-red-700">{error}</p>}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={save}
              disabled={busy || !dirty || empty}
              className="rounded-full border-2 border-ink bg-brand px-6 py-2.5 font-bold text-white shadow-[0_3px_0_#14141f] disabled:opacity-50"
            >
              {busy ? "Saving..." : "Save note"}
            </button>
            <button onClick={discard} disabled={!dirty} className="rounded-full border-2 border-ink bg-white px-6 py-2.5 font-bold disabled:opacity-50">
              Discard
            </button>
            {existing && (
              <button onClick={remove} disabled={busy} className="ml-auto rounded-full border-2 border-ink bg-blush px-6 py-2.5 font-bold text-red-900">
                Delete note
              </button>
            )}
          </div>
        </section>
      </div>
    </>
  );
}