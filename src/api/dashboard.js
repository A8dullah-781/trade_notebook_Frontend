import { api } from "./client";

export const getSummaryApi = (month) => api("/dashboard/summary", { params: { month } });
export const getCalendarApi = (month) => api("/dashboard/calendar", { params: { month } });