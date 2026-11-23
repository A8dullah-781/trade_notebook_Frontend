import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { resendApi } from "../../api/auth";
import Modal from "../ui/Modal";
import PopupIcon from "../ui/PopupIcon";
import PopupButton from "../ui/PopupButton";

export default function VerifyLimitModal({ onClose }) {
  const { user } = useAuth();
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setMsg(null);
    setBusy(true);
    try {
      await resendApi(user.email);
      setMsg({ ok: true, text: "Link sent. Check your inbox." });
    } catch (e) {
      setMsg({ text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose}>
      <div className="text-center">
        <PopupIcon type="mail" />
        <h2 className="text-2xl font-extrabold">Verify to keep logging</h2>
        <p className="my-3 text-sm text-ink/60">
          You have logged 20 trades. Verify your email to add more. Your trades are kept.
        </p>
        {msg && <p className={`mb-3 text-sm font-bold ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
        <div className="flex justify-center gap-3">
          <PopupButton variant="ghost" onClick={onClose}>Later</PopupButton>
          <PopupButton onClick={resend} disabled={busy}>Resend link</PopupButton>
        </div>
      </div>
    </Modal>
  );
}