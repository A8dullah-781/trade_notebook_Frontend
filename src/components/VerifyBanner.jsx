import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { resendApi } from "../api/auth";

export default function VerifyBanner() {
  const { user } = useAuth();
  const key = `verifyBannerClosed:${user.id}`;
  const [closed, setClosed] = useState(() => {
    try { return sessionStorage.getItem(key) === "1"; } catch { return false; }
  });
  const [msg, setMsg] = useState("");

  if (user.email_verified || closed) return null;

  const close = () => {
    try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ }
    setClosed(true);
  };

  const resend = async () => {
    try {
      await resendApi(user.email);
      setMsg("Link sent");
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div className="mx-auto mt-3 flex w-[95%] flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-sun px-4 py-2.5 text-sm font-bold shadow-[3px_3px_0_#14141f] sm:flex-nowrap">
      <span className="min-w-0 flex-1">
        Verify your email. Unverified accounts with no data are deleted after 30 days. We sent a link to {user.email}.
      </span>
      <button onClick={resend} className="shrink-0 rounded-full border-2 border-ink bg-white px-4 py-1">
        {msg || "Resend link"}
      </button>
      <button
        onClick={close}
        aria-label="Close"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-white text-base leading-none hover:bg-blush"
      >
        ✕
      </button>
    </div>
  );
}