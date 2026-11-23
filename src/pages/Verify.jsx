import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, getToken } from "../api/client";
import { verifyApi, resendApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { PopupCard } from "../components/ui/Modal";
import PopupIcon from "../components/ui/PopupIcon";
import PopupButton from "../components/ui/PopupButton";
import Field from "../components/ui/Field";

export default function Verify() {
  const [params] = useSearchParams();
  const { user, setUser } = useAuth();
  const [state, setState] = useState("loading");
  const [result, setResult] = useState(null);
  const [email, setEmail] = useState("");
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // links work once; StrictMode would run this twice
    ran.current = true;
    verifyApi(params.get("token"))
      .then(async (data) => {
        setResult(data);
        if (getToken()) {
          try { setUser(await api("/me")); } catch { /* the link still worked */ }
        }
        setState("ok");
      })
      .catch(() => setState("fail"));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const newAddress = result?.email ?? result?.newEmail ?? result?.new_email ?? result?.user?.email ?? null;
  const changed = result?.type === "change_email" || !!(result?.newEmail ?? result?.new_email);

  const sendNew = async () => {
    setNote(null);
    const target = user?.email ?? email.trim();
    if (!target) return setNote({ text: "Enter your email" });
    setBusy(true);
    try {
      await resendApi(target);
      setNote({ ok: true, text: "A new link is on its way. Check your inbox." });
    } catch (e) {
      setNote({ text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <PopupCard className="text-center">
        {state === "loading" && <h2 className="text-2xl font-extrabold">Verifying...</h2>}

        {state === "ok" && (
          <>
            <PopupIcon type="ok" />
            <h2 className="text-2xl font-extrabold">{changed ? "Email updated" : "Email verified"}</h2>
            <p className="my-3 text-sm text-ink/60">
              {changed
                ? newAddress
                  ? <>You now log in with <b>{newAddress}</b>.</>
                  : "Your new email is confirmed. Use it to log in from now on."
                : "Your email is confirmed. You can log trades without a limit."}
            </p>
            <Link to="/">
              <PopupButton>{changed ? "Done" : "Go to dashboard"}</PopupButton>
            </Link>
          </>
        )}

        {state === "fail" && (
          <>
            <PopupIcon type="fail" />
            <h2 className="text-2xl font-extrabold">This link has expired</h2>
            <p className="my-3 text-sm text-ink/60">
              Verification links last 24 hours and work once. Send yourself a new one.
            </p>
            {!user && (
              <div className="mb-3 text-left">
                <Field label="Your email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
              </div>
            )}
            {note && <p className={`mb-3 text-sm font-bold ${note.ok ? "text-green-800" : "text-red-700"}`}>{note.text}</p>}
            <PopupButton onClick={sendNew} disabled={busy}>{busy ? "Sending..." : "Send a new link"}</PopupButton>
          </>
        )}
      </PopupCard>
    </div>
  );
}