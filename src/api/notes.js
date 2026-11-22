import { api } from "./client";

export const getNotesApi = (params) => api("/notes", { params });
export const saveNoteApi = (date, body) => api(`/notes/${date}`, { method: "PUT", body });
export const deleteNoteApi = (date) => api(`/notes/${date}`, { method: "DELETE" });