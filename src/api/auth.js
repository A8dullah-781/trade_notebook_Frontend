import { api } from "./client";

export const loginApi = (body) => api("/auth/login", { method: "POST", body });
export const signupApi = (body) => api("/auth/signup", { method: "POST", body });
export const googleApi = (body) => api("/auth/google", { method: "POST", body });
export const verifyApi = (token) => api("/auth/verify", { method: "POST", body: { token } });
export const forgotApi = (email) => api("/auth/forgot", { method: "POST", body: { email } });
export const resetApi = (token, newPassword) =>
  api("/auth/reset", { method: "POST", body: { token, newPassword } });

export const resendApi = (email) => api("/auth/resend", { method: "POST", body: { email } });