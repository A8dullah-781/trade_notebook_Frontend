import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetApi } from "../api/auth";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";

export default function Reset() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const navigate = useNavigate();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (pw.length < 8) return setError("Password must be at least 8 characters");
    if (pw !== pw2) return setError("Passwords do not match");
    setBusy(true);
    try {
      await resetApi(token, pw);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={submit}>
        <h2 className="text-3xl font-extrabold">Choose a new password</h2>
        <p className="mb-5 mt-1 text-ink/60">Pick something you have not used here before.</p>
        <Field label="New password" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="At least 8 characters" required />
        <Field label="Confirm new password" type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="Type it again" required />
        {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
        <Button disabled={busy || !token}>Save new password</Button>
        <p className="mt-4 text-sm text-ink/60">
          Link expired? <Link to="/forgot" className="font-bold text-brand underline">Ask for a new one</Link>
        </p>
      </form>
    </AuthLayout>
  );
}