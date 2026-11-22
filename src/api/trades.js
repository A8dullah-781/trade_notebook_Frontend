import { api } from "./client";

export const addTradeApi = (body) => api("/trades", { method: "POST", body });
export const updateTradeApi = (id, body) => api(`/trades/${id}`, { method: "PUT", body });
export const getTradesApi = (params) => api("/trades", { params });
export const deleteTradeApi = (id) => api(`/trades/${id}`, { method: "DELETE" });

export const uploadScreenshotApi = (id, file) => {
  const fd = new FormData();
  fd.append("screenshot", file); // field name must match multer on the backend
  return api(`/trades/${id}/screenshot`, { method: "POST", body: fd });
};
export const deleteScreenshotApi = (id) => api(`/trades/${id}/screenshot`, { method: "DELETE" });