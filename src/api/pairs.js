import { api } from "./client";

export const searchPairsApi = (q) =>
  api("/pairs/search", { params: { q } }).then((d) => (Array.isArray(d) ? d : d?.pairs ?? []));