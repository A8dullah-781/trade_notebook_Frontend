import { useState } from "react";
import { changeEmailApi } from "../../api/me";
import Modal from "../ui/Modal";
import Field from "../ui/Field";
import PopupButton from "../ui/PopupButton";

export default function ChangeEmailModal({ onClose, onSent }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await changeEmailApi(email.trim(), password);
      onSent(email.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal onClose={() => !busy && onClose()}>
      <form onSubmit={submit}>
        <h2 className="text-2xl font-extrabold">Change email</h2>
        <p className="my-3 text-sm text-ink/60">We send a link to your new address. Your email changes only after you click it.</p>
        <Field label="New email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="new@email.com" required />
        <Field label="Current password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required />
        {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
        <div className="flex justify-end gap-3">
          <PopupButton type="button" variant="ghost" onClick={onClose} disabled={busy}>Cancel</PopupButton>
          <PopupButton disabled={busy}>{busy ? "Sending..." : "Send link"}</PopupButton>
        </div>
      </form>
    </Modal>
  );
}