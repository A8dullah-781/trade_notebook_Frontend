import { useState } from "react";
import Modal from "../ui/Modal";
import PopupIcon from "../ui/PopupIcon";
import PopupButton from "../ui/PopupButton";

export default function LinkSentModal({ email, onResend, onDone }) {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setMsg(null);
    setBusy(true);
    try {
      await onResend();
      setMsg({ ok: true, text: "Sent again" });
    } catch (e) {
      setMsg({ text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onDone}>
      <div className="text-center">
        <PopupIcon type="mail" />
        <h2 className="text-2xl font-extrabold">Check your inbox</h2>
        <p className="my-3 text-sm text-ink/60">
          We sent a link to <b>{email}</b>. It expires in 24 hours.
        </p>
        <p className="mb-4 text-sm text-ink/60">Not there? Check spam, or send it again.</p>
        {msg && <p className={`mb-3 text-sm font-bold ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
        <div className="flex justify-center gap-3">
          <PopupButton variant="ghost" onClick={resend} disabled={busy}>Resend link</PopupButton>
          <PopupButton onClick={onDone}>Done</PopupButton>
        </div>
      </div>
    </Modal>
  );
}