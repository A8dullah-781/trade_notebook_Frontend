import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resendApi } from "../api/auth";
import Navbar from "./Navbar";
import VerifyBanner from "./VerifyBanner";
import Modal from "./ui/Modal";
import Button from "./ui/Button";

export default function Layout() {
  const { user } = useAuth();
  const [popup, setPopup] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const open = () => setPopup(true);
    window.addEventListener("auth:unverified", open);
    return () => window.removeEventListener("auth:unverified", open);
  }, []);

  const resend = async () => {
    try {
      await resendApi(user.email);
      setMsg("Link sent. Check your inbox.");
    } catch (e) {
      setMsg(e.message);
    }
  };

  return (
    <>
      <VerifyBanner />
      <Navbar />
      <main className="mx-auto max-w-6xl p-4 md:p-8">
        <Outlet />
      </main>

      {popup && (
        <Modal onClose={() => setPopup(false)}>
          <h2 className="text-2xl font-extrabold">Verify to keep logging</h2>
          <p className="my-3 text-ink/60">
            You have logged 20 trades. Verify your email to add more. Your trades are kept.
          </p>
          {msg && <p className="mb-3 text-sm font-bold">{msg}</p>}
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => { setPopup(false); setMsg(""); }}>Later</Button>
            <Button onClick={resend}>Resend link</Button>
          </div>
        </Modal>
      )}
    </>
  );
}