import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotApi } from "../api/auth";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";

export default function Forgot() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (e) => {
    e?.preventDefault();
    setError("");
    setBusy(true);
    try {
      await forgotApi(email);
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <Link to="/login" className="mb-8 block text-sm font-bold text-brand underline">‹ Back to log in</Link>
      {sent ? (
        <>
          <h2 className="text-3xl font-extrabold">Check your inbox</h2>
          <p className="my-3 text-ink/60">
            If an account exists for that email, a reset link is on its way. It works once and expires in 1 hour.
          </p>
          <div className="flex gap-3">
            <Link to="/login" className="flex-1"><Button>Back to log in</Button></Link>
            <Button variant="ghost" onClick={send} disabled={busy}>Send again</Button>
          </div>
          {error && <p className="mt-3 text-sm font-bold text-red-700">{error}</p>}
          <p className="mt-4 text-sm text-ink/50">Nothing after a few minutes? Check your spam folder.</p>
        </>
      ) : (
        <form onSubmit={send}>
          <h2 className="text-3xl font-extrabold">Forgot your password?</h2>
          <p className="mb-5 mt-1 text-ink/60">Enter your email and we will send you a link to reset it.</p>
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" required />
          {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
          <Button disabled={busy}>Send reset link</Button>
        </form>
      )}
    </AuthLayout>
  );
}