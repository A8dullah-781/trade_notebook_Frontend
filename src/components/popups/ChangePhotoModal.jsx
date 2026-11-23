import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getMeApi, uploadAvatarApi } from "../../api/me";
import Modal from "../ui/Modal";
import PopupButton from "../ui/PopupButton";
import Avatar from "../Avatar";

const MAX = 5 * 1024 * 1024;

export default function ChangePhotoModal({ onClose }) {
  const { user, setUser } = useAuth();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const pick = (f) => {
    if (!f) return;
    if (!["image/png", "image/jpeg"].includes(f.type)) return setError("Photo must be PNG or JPG");
    if (f.size > MAX) return setError("Photo must be 5 MB or less");
    setError("");
    setFile(f);
  };

  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await uploadAvatarApi(file);
      const me = await getMeApi();
      const url = data?.avatar_url ?? data?.user?.avatar_url ?? data?.url;
      setUser({ ...me, avatar_url: me.avatar_url ?? url ?? null });
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={() => !busy && onClose()}>
      <h2 className="text-2xl font-extrabold">Change photo</h2>
      <div className="my-5 flex items-center gap-4">
        {preview ? (
          <img src={preview} alt="" className="h-20 w-20 shrink-0 rounded-full border-2 border-ink object-cover" />
        ) : (
          <Avatar user={user} size={80} className="shrink-0" />
        )}
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); pick(e.dataTransfer.files[0]); }}
          className="flex-1 cursor-pointer rounded-2xl border-2 border-dashed border-ink bg-mist p-3 text-sm"
        >
          <b>Drop an image</b> or choose a file. PNG or JPG, up to 5 MB.
          <input
            type="file"
            accept="image/png,image/jpeg"
            hidden
            onChange={(e) => { pick(e.target.files[0]); e.target.value = ""; }}
          />
        </label>
      </div>
      {error && <p className="mb-3 text-sm font-bold text-red-700">{error}</p>}
      <div className="flex justify-end gap-3">
        <PopupButton variant="ghost" onClick={onClose} disabled={busy}>Cancel</PopupButton>
        <PopupButton onClick={save} disabled={!file || busy}>{busy ? "Saving..." : "Save photo"}</PopupButton>
      </div>
    </Modal>
  );
}