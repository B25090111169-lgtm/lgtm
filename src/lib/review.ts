import type { Entry } from "./types";

const DAY = 86_400_000;

function utcDay(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Invalid date: ${value}`);
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (Number.isNaN(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid date: ${value}`);
  }
  return timestamp / DAY;
}

function addDays(value: string, days: number): number {
  return utcDay(value) + days;
}

export function getReviewState(
  entry: Entry,
  today: string,
): "current" | "due" | "expired" | "draft" {
  if (entry.status === "draft") return "draft";
  if (entry.status === "expired") return "expired";
  return utcDay(today) >= addDays(entry.lastVerified, entry.reviewCycleDays) ? "due" : "current";
}
