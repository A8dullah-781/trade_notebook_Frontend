import { api } from "./client";

const list = (d) => (Array.isArray(d) ? d : d?.strategies ?? []);
export const getStrategiesApi = () => api("/strategies").then(list);
export const addStrategyApi = (name) => api("/strategies", { method: "POST", body: { name } });
export const deleteStrategyApi = (id) => api(`/strategies/${id}`, { method: "DELETE" });