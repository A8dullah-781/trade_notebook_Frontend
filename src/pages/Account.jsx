import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import { setToken } from "../api/client";
import { getMeApi, updateMeApi, deleteAvatarApi, changeEmailApi, changePasswordApi, deleteAccountApi } from "../api/me";
import { forgotApi, resendApi } from "../api/auth";
import Avatar from "../components/Avatar";
import TimezonePicker from "../components/TimezonePicker";
import Modal from "../components/ui/Modal";
import Field from "../components/ui/Field";
import Button from "../components/ui/Button";
import PopupButton from "../components/ui/PopupButton";
import ChangePhotoModal from "../components/popups/ChangePhotoModal";
import ChangeEmailModal from "../components/popups/ChangeEmailModal";
import LinkSentModal from "../components/popups/LinkSentModal";
import LogoutModal from "../components/popups/LogoutModal";

const card = "mb-6 max-w-xl rounded-3xl border-2 border-ink bg-white p-6";
const msgCls = (ok) => `mb-3 text-sm font-bold ${ok ? "text-green-800" : "text-red-700"}`;

function Note({ n }) {
  return n?.text ? <p className={msgCls(n.ok)}>{n.text}</p> : null;
}

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const refresh = async () => setUser(await getMeApi());

  // profile
  const [name, setName] = useState(user.name);
  const [tz, setTz] = useState(user.timezone);
  const [pNote, setPNote] = useState(null);
  const [photoNote, setPhotoNote] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  // email
  const [vNote, setVNote] = useState(null);

  // password
  const [pw, setPw] = useState({ cur: "", next: "", again: "" });
  const [wNote, setWNote] = useState(null);
  const [resetSent, setResetSent] = useState(false);

  // popups
  const [photoOpen, setPhotoOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const [pending, setPending] = useState(null); // { email, password } after a change-email link was sent
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [dNote, setDNote] = useState(null);
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setPNote(null);
    if (!name.trim()) return setPNote({ text: "Enter your name" });
    if (!tz) return setPNote({ text: "Pick a timezone from the list" });
    setBusy(true);
    try {
      await updateMeApi({ name: name.trim(), timezone: tz });
      await refresh();
      setPNote({ ok: true, text: "Saved" });
    } catch (err) {
      setPNote({ text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async () => {
    setPhotoNote(null);
    setPhotoBusy(true);
    try {
      await deleteAvatarApi();
      await refresh();
      setUser((u) => ({ ...u, avatar_url: null }));
    } catch (err) {
      setPhotoNote({ text: err.message });
    } finally {
      setPhotoBusy(false);
    }
  };

  const sendVerify = async () => {
    setVNote(null);
    setBusy(true);
    try {
      await resendApi(user.email);
      setVNote({ ok: true, text: `Verification link sent to ${user.email}. Check your inbox.` });
    } catch (err) {
      setVNote({ text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setWNote(null);
    if (pw.next.length < 8) return setWNote({ text: "New password must be at least 8 characters" });
    if (pw.next !== pw.again) return setWNote({ text: "Passwords do not match" });
    setBusy(true);
    try {
      const data = await changePasswordApi(pw.cur, pw.next);
      if (data?.token) setToken(data.token); // old tokens stop working, the server sends a fresh one
      setPw({ cur: "", next: "", again: "" });
      setWNote({ ok: true, text: "Password updated" });
    } catch (err) {
      setWNote({ text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const sendReset = async () => {
    setWNote(null);
    try {
      await forgotApi(user.email);
      setResetSent(true);
    } catch (err) {
      setWNote({ text: err.message });
    }
  };

  const removeAccount = async (body) => {
    setDNote(null);
    setBusy(true);
    try {
      await deleteAccountApi(body);
      logout();
    } catch (err) {
      setDNote({ text: err.message });
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="text-4xl font-extrabold">Account</h1>
      <p className="mb-6 text-ink/60">Your photo, name, email and password.</p>

      {/* Profile */}
      <form onSubmit={saveProfile} className={card}>
        <h2 className="mb-4 text-xl font-extrabold">Profile</h2>
        <div className="mb-4 flex items-center gap-4">
          <Avatar user={user} size={72} />
          <div className="min-w-0">
            <div className="flex gap-2">
              <button type="button" onClick={() => setPhotoOpen(true)} className="rounded-full border-2 border-ink bg-sun px-4 py-2 text-sm font-bold">
                Change photo
              </button>
              {user.avatar_url && (
                <button type="button" onClick={removePhoto} disabled={photoBusy} className="rounded-full border-2 border-ink px-4 py-2 text-sm font-bold">
                  {photoBusy ? "Removing..." : "Remove"}
                </button>
              )}
            </div>
            <p className="mt-1 text-xs text-ink/50">PNG or JPG, up to 4 MB</p>
            <Note n={photoNote} />
          </div>
        </div>

        <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required />
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/60">Timezone</span>
        <TimezonePicker value={tz} onChange={setTz} />
        <p className="mb-4 mt-2 text-xs text-ink/50">
          Used to group your trades into days and to show times. Current: {user.timezone}
        </p>
        <Note n={pNote} />
        <Button disabled={busy}>Save profile</Button>
      </form>

      {/* Email */}
      <section className={card}>
        <h2 className="text-xl font-extrabold">Email</h2>
        <p className="mb-4 text-sm text-ink/60">
          Current email: <b>{user.email}</b>{" "}
          {!user.email_verified && <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold">Not verified</span>}
        </p>
        {!user.email_verified ? (
          <>
            <p className="mb-3 text-sm text-ink/60">Verify your email first. Then you can change it here.</p>
            <Note n={vNote} />
            <PopupButton type="button" onClick={sendVerify} disabled={busy}>Send verification link</PopupButton>
          </>
        ) : !user.has_password ? (
          <p className="text-sm text-ink/60">This account signs in with Google, so the email can't be changed here.</p>
        ) : (
          <PopupButton type="button" onClick={() => setEmailOpen(true)}>Change email</PopupButton>
        )}
      </section>

      {/* Password */}
      <form onSubmit={changePassword} className={card}>
        <h2 className="text-xl font-extrabold">Password</h2>
        {!user.has_password ? (
          <p className="mt-2 text-sm text-ink/60">This account signs in with Google, so there is no password to change.</p>
        ) : (
          <>
            <p className="mb-4 text-sm text-ink/60">Change it while you are logged in.</p>
            <Field label="Current password" type="password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} placeholder="Your password" required />
            <div className="-mt-2 mb-4">
              {resetSent ? (
                <p className="text-sm font-bold text-green-800">Reset link sent to {user.email}.</p>
              ) : (
                <button type="button" onClick={sendReset} className="text-sm font-bold text-brand underline">
                  Forgot your current password?
                </button>
              )}
            </div>
            <Field label="New password" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} placeholder="At least 8 characters" required />
            <Field label="Confirm new password" type="password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} placeholder="Type it again" required />
            <Note n={wNote} />
            <Button disabled={busy}>Update password</Button>
          </>
        )}
      </form>

      {/* Log out */}
      <div className={`${card} flex items-center justify-between gap-4 !bg-blush`}>
        <div>
          <h2 className="text-xl font-extrabold">Log out</h2>
          <p className="text-sm">You will need to log in again on this device.</p>
        </div>
        <button onClick={() => setConfirmLogout(true)} className="shrink-0 rounded-full border-2 border-ink bg-white px-5 py-2 font-bold text-red-900">
          Log out
        </button>
      </div>

      {/* Delete account */}
      <div className={`${card} border-red-700`}>
        <h2 className="text-xl font-extrabold text-red-800">Delete account</h2>
        <p className="mb-4 text-sm text-ink/60">This removes your trades, notes and screenshots for good.</p>
        <button onClick={() => { setDNote(null); setDelPw(""); setConfirmDelete(true); }} className="rounded-full border-2 border-ink bg-white px-5 py-2 font-bold text-red-900">
          Delete my account
        </button>
      </div>

      {/* Popups */}
      {photoOpen && <ChangePhotoModal onClose={() => setPhotoOpen(false)} />}

      {emailOpen && (
        <ChangeEmailModal
          onClose={() => setEmailOpen(false)}
          onSent={(email, password) => {
            setEmailOpen(false);
            setPending({ email, password });
          }}
        />
      )}

      {pending && (
        <LinkSentModal
          email={pending.email}
          onResend={() => changeEmailApi(pending.email, pending.password)}
          onDone={() => setPending(null)}
        />
      )}

      {confirmLogout && <LogoutModal onClose={() => setConfirmLogout(false)} />}

      {confirmDelete && (
        <Modal onClose={() => !busy && setConfirmDelete(false)}>
          <h2 className="text-2xl font-extrabold text-red-800">Delete your account?</h2>
          <p className="my-3 text-ink/60">All your trades, notes and screenshots will be deleted. This can't be undone.</p>
          {user.has_password ? (
            <Field label="Current password" type="password" value={delPw} onChange={(e) => setDelPw(e.target.value)} placeholder="Your password" />
          ) : (
            <div className="mb-4">
              <p className="mb-2 text-sm font-bold">Confirm with Google:</p>
              <GoogleLogin onSuccess={(r) => removeAccount({ idToken: r.credential })} onError={() => setDNote({ text: "Google sign-in failed" })} />
            </div>
          )}
          <Note n={dNote} />
          <div className="flex gap-3">
            <PopupButton variant="ghost" onClick={() => setConfirmDelete(false)} disabled={busy}>Cancel</PopupButton>
            {user.has_password && (
              <PopupButton variant="danger" disabled={busy || !delPw} onClick={() => removeAccount({ currentPassword: delPw })}>
                {busy ? "Deleting..." : "Delete account"}
              </PopupButton>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}