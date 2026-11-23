import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext.jsx";
import { loginApi, signupApi, googleApi } from "../api/auth.js";
import { browserTimezone } from "../utils/timezone.js";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";

export default function Auth({ mode }) {
  const isSignup = mode === "signup";
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isSignup) {
        const data = await signupApi({ ...form, timezone: browserTimezone() });
        if (data?.token) {
  try { sessionStorage.setItem("justSignedUp", "1"); } catch { /* ignore */ }
  await login(data.token);
  navigate("/");
} else {
          navigate("/login");
        }
      } else {
        const data = await loginApi({ email: form.email, password: form.password });
        await login(data.token);
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const google = async (credential) => {
    setError("");
    try {
      const data = await googleApi({ idToken: credential, timezone: browserTimezone() });
      await login(data.token);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  const tab = (active) =>
    `flex-1 rounded-full py-2 text-center font-bold ${active ? "bg-ink text-white" : ""}`;

  return (
    <AuthLayout>
      <div className="mb-6 flex rounded-full border-2 border-ink bg-mist p-1">
        <Link to="/login" className={tab(!isSignup)}>Log in</Link>
        <Link to="/signup" className={tab(isSignup)}>Sign up</Link>
      </div>

      <h2 className="text-3xl font-extrabold">{isSignup ? "Start your notebook" : "Welcome back"}</h2>
      <p className="mb-5 text-ink/60">{isSignup ? "Free. Takes under a minute." : "Log in to see your trades."}</p>

      <div className="mb-4 flex justify-center">
        <GoogleLogin onSuccess={(r) => google(r.credential)} onError={() => setError("Google sign-in failed")} />
      </div>
      <p className="mb-4 text-center text-sm text-ink/50">or</p>

      <form onSubmit={submit}>
        {isSignup && <Field label="Name" value={form.name} onChange={set("name")} placeholder="Your name" required />}
        <Field label="Email" type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" required />
        <Field label="Password" type="password" value={form.password} onChange={set("password")}
          placeholder={isSignup ? "At least 8 characters" : "Your password"} required />

        {!isSignup && (
          <div className="-mt-2 mb-4 text-right">
            <Link to="/forgot" className="text-sm font-bold text-brand underline">Forgot password?</Link>
          </div>
        )}

        {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
        <Button disabled={busy}>{busy ? "Please wait..." : isSignup ? "Create account" : "Log in"}</Button>
      </form>
    </AuthLayout>
  );
}