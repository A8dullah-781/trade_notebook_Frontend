import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "./Navbar";
import VerifyBanner from "./VerifyBanner";
import VerifyLimitModal from "./popups/VerifyLimitModal";
import VerifyEmailModal from "./popups/VerifyEmailModal";

export default function Layout() {
  const { user } = useAuth();
  const [limitPopup, setLimitPopup] = useState(false);
  const [signupPopup, setSignupPopup] = useState(() => {
    try { return sessionStorage.getItem("justSignedUp") === "1"; } catch { return false; }
  });

  // the 21st trade for an unverified account fires this event from the API client
  useEffect(() => {
    const open = () => setLimitPopup(true);
    window.addEventListener("auth:unverified", open);
    return () => window.removeEventListener("auth:unverified", open);
  }, []);

  const closeSignup = () => {
    try { sessionStorage.removeItem("justSignedUp"); } catch { /* ignore */ }
    setSignupPopup(false);
  };

  return (
    <>
      <VerifyBanner />
      <Navbar />
      <main className="mx-auto max-w-[90rem] p-4 md:p-8">
        <Outlet />
      </main>

      {limitPopup && <VerifyLimitModal onClose={() => setLimitPopup(false)} />}
      {signupPopup && !user.email_verified && <VerifyEmailModal onClose={closeSignup} />}
    </>
  );
}