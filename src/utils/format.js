import { DateTime } from "luxon";

export const money = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return "-";
  return `${n > 0 ? "+" : n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
};

export const fmtR = (v) => {
  if (v === null || v === undefined || v === "") return "N/A";
  const n = Number(v);
  return `${n > 0 ? "+" : ""}${n.toFixed(1)}R`;
};

const local = (iso, tz) => DateTime.fromISO(iso, { zone: "utc" }).setZone(tz);

export const fmtDateTime = (iso, tz) => local(iso, tz).toFormat("ccc, d LLL · h:mm a"); // Wed, 28 Oct · 1:40 PM
export const fmtCardDate = (iso, tz) => local(iso, tz).toFormat("d LLL · h:mm a"); // 28 Oct · 1:40 PM
export const fmtTime = (iso, tz) => local(iso, tz).toFormat("h:mm a"); // 1:40 PM
export const fmtDate = (iso, tz) => local(iso, tz).toFormat("ccc, d LLL yyyy");

// a picked day ("2026-10-23") -> UTC instant of that day's start in the user's timezone
export const dayStartUtc = (ymd, tz, plusDays = 0) =>
  DateTime.fromISO(ymd, { zone: tz }).plus({ days: plusDays }).startOf("day").toUTC().toISO();

// UTC instant from the backend -> value for <input type="datetime-local"> in the user's timezone (must stay 24h)
export const toInputDateTime = (iso, tz) => local(iso, tz).toFormat("yyyy-LL-dd'T'HH:mm");