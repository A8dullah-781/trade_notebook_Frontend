import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { loginApi, signupApi, googleApi } from "../api/auth";
import { browserTimezone } from "../utils/timezone";
import AuthLayout from "../components/AuthLayout";
import GoogleButton from "../components/GoogleButton";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";

const round = "!rounded-xl"; // inputs on the auth screens are less round than the buttons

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
    `flex-1 rounded-full py-2 text-center text-sm font-bold ${active ? "bg-ink text-white" : "text-ink"}`;

  return (
    <AuthLayout>
      <div className="mb-5 flex rounded-full border-2 border-ink bg-mist p-1">
        <Link to="/login" className={tab(!isSignup)}>Log in</Link>
        <Link to="/signup" className={tab(isSignup)}>Sign up</Link>
      </div>

      <h2 className="text-3xl font-extrabold tracking-tight">{isSignup ? "Start your notebook" : "Welcome back"}</h2>
      <p className="mb-4 mt-0.5 text-sm text-ink/60">{isSignup ? "Free. Takes under a minute." : "Log in to see your trades."}</p>

      <GoogleButton onCredential={google} onError={() => setError("Google sign-in failed")} />

      <div className="my-4 flex items-center gap-3 text-xs font-bold text-ink/60">
        <span className="h-px flex-1 bg-ink/15" />
        or
        <span className="h-px flex-1 bg-ink/15" />
      </div>

      <form onSubmit={submit}>
        {isSignup && (
          <Field label="Name" className={round} value={form.name} onChange={set("name")} placeholder="Your name" maxLength={50} required />
        )}
        <Field label="Email" className={round} type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" required />
        <Field
          label="Password"
          className={round}
          type="password"
          value={form.password}
          onChange={set("password")}
          placeholder={isSignup ? "At least 8 characters" : "Your password"}
          required
        />

        {!isSignup && (
          <div className="-mt-2 mb-4 text-right">
            <Link to="/forgot" className="text-xs font-bold text-brand underline">Forgot password?</Link>
          </div>
        )}

        {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
        <Button disabled={busy}>{busy ? "Please wait..." : isSignup ? "Create account" : "Log in"}</Button>
      </form>

      <p className="mt-4 text-sm text-ink/60">
        {isSignup ? (
          <>Already have an account? <Link to="/login" className="font-bold text-brand underline">Log in</Link></>
        ) : (
          <>New here? <Link to="/signup" className="font-bold text-brand underline">Create an account</Link></>
        )}
      </p>
    </AuthLayout>
  );
}