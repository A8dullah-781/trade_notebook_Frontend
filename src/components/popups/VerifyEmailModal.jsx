import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { resendApi } from "../../api/auth";
import Modal from "../ui/Modal";
import PopupIcon from "../ui/PopupIcon";
import PopupButton from "../ui/PopupButton";

export default function VerifyEmailModal({ onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const resend = async () => {
    setMsg(null);
    setBusy(true);
    try {
      await resendApi(user.email);
      setMsg({ ok: true, text: "Link sent" });
    } catch (e) {
      setMsg({ text: e.message });
    } finally {
      setBusy(false);
    }
  };

  const different = () => {
    onClose();
    logout();
    navigate("/signup");
  };

  return (
    <Modal onClose={onClose}>
      <div className="text-center">
        <PopupIcon type="mail" />
        <h2 className="text-2xl font-extrabold">Verify your email</h2>
        <p className="my-3 text-sm text-ink/60">
          We sent a link to <b>{user.email}</b>. Click it to finish setting up your notebook.
        </p>
        {msg && <p className={`mb-3 text-sm font-bold ${msg.ok ? "text-green-800" : "text-red-700"}`}>{msg.text}</p>}
        <div className="flex flex-col items-center gap-3">
          <PopupButton variant="ghost" onClick={resend} disabled={busy}>Resend email</PopupButton>
          <PopupButton onClick={different}>Use a different email</PopupButton>
        </div>
      </div>
    </Modal>
  );
}