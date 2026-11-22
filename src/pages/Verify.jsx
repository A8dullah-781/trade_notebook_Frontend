import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, getToken } from "../api/client";
import { verifyApi } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import Button from "../components/ui/Button";

export default function Verify() {
  const [params] = useSearchParams();
  const { setUser } = useAuth();
  const [state, setState] = useState("loading");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return; // links work once; StrictMode would run this twice
    ran.current = true;
    verifyApi(params.get("token"))
      .then(async () => {
        if (getToken()) setUser(await api("/me"));
        setState("ok");
      })
      .catch(() => setState("fail"));
  }, []);

  return (
    <AuthLayout>
      {state === "loading" && <h2 className="text-3xl font-extrabold">Verifying...</h2>}
      {state === "ok" && (
        <>
          <h2 className="text-3xl font-extrabold">Email verified</h2>
          <p className="my-3 text-ink/60">Your email is confirmed. You can log trades without a limit.</p>
          <Link to="/"><Button>Go to dashboard</Button></Link>
        </>
      )}
      {state === "fail" && (
        <>
          <h2 className="text-3xl font-extrabold">This link has expired</h2>
          <p className="my-3 text-ink/60">Verification links last 24 hours and work once. Log in to send yourself a new one.</p>
          <Link to="/login"><Button>Go to log in</Button></Link>
        </>
      )}
    </AuthLayout>
  );
}