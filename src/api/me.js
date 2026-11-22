import { api } from "./client";

export const getMeApi = () => api("/me");
export const updateMeApi = (body) => api("/me", { method: "PUT", body });

export const uploadAvatarApi = (file) => {
  const fd = new FormData();
  fd.append("avatar", file); // field name must match multer on the backend
  return api("/me/avatar", { method: "POST", body: fd });
};
export const deleteAvatarApi = () => api("/me/avatar", { method: "DELETE" });

export const changeEmailApi = (email, currentPassword) =>
  api("/me/email", { method: "PUT", body: { email, newEmail: email, currentPassword } });

export const changePasswordApi = (currentPassword, newPassword) =>
  api("/me/password", { method: "PUT", body: { currentPassword, newPassword } });

export const deleteAccountApi = (body) => api("/me", { method: "DELETE", body });