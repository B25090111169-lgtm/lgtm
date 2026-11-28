import type { Entry } from "./types";

export interface EntryFilters {
  country?: string;
  industry?: string;
  audience?: string;
  cost?: "free" | "paid" | "unknown";
  updated?: "30" | "90" | "all";
  today: string;
}

export function filterEntries(entries: Entry[], filters: EntryFilters): Entry[] {
  const cutoff =
    filters.updated && filters.updated !== "all"
      ? Date.parse(`${filters.today}T00:00:00Z`) - Number(filters.updated) * 86_400_000
      : null;

  return entries.filter((entry) => {
    if (filters.country && !entry.countries.includes(filters.country)) return false;
    if (filters.industry && !entry.industries.includes(filters.industry)) return false;
    if (filters.audience && !entry.audience.includes(filters.audience)) return false;
    const cost = entry.cost === null ? "unknown" : /免费|free/i.test(entry.cost) ? "free" : "paid";
    if (filters.cost && cost !== filters.cost) return false;
    if (cutoff !== null && Date.parse(`${entry.lastVerified}T00:00:00Z`) < cutoff) return false;
    return true;
  });
}
