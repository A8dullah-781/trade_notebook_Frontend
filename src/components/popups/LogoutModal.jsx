import { useAuth } from "../../context/AuthContext";
import Modal from "../ui/Modal";
import PopupButton from "../ui/PopupButton";

export default function LogoutModal({ onClose }) {
  const { logout } = useAuth();
  return (
    <Modal onClose={onClose}>
      <h2 className="text-2xl font-extrabold">Log out?</h2>
      <p className="my-3 text-ink/60">You will need your email and password to get back in.</p>
      <div className="flex gap-3">
        <PopupButton variant="ghost" onClick={onClose}>Stay logged in</PopupButton>
        <PopupButton variant="danger" onClick={logout}>Log out</PopupButton>
      </div>
    </Modal>
  );
}