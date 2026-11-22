import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { resendApi } from "../api/auth";

export default function VerifyBanner() {
  const { user } = useAuth();
  const [msg, setMsg] = useState("");
  if (user.email_verified) return null;

  const resend = async () => {
    try {
      await resendApi(user.email);
      setMsg("Link sent");
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-sun px-4 py-3 text-sm font-bold">
      <span>
        Verify your email. Unverified accounts with no data are deleted after 30 days. We sent a link to {user.email}.
      </span>
      <button onClick={resend} className="rounded-full border-2 border-ink bg-white px-4 py-1">
        {msg || "Resend link"}
      </button>
    </div>
  );
}