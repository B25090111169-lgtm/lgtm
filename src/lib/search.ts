import type { EntryFilters } from "./filter";
import type { Entry } from "./types";

export interface PagefindResultData {
  url: string;
  excerpt: string;
  meta?: Record<string, string>;
}

export interface EntrySearchResult {
  entry: Entry;
  excerpt: string;
}

export function mapPagefindResults(
  entries: Entry[],
  results: PagefindResultData[],
): EntrySearchResult[] {
  const entriesBySlug = new Map(entries.map((entry) => [entry.slug, entry]));

  return results.flatMap(({ url, excerpt }) => {
    const match = /^\/e\/([^/]+)\/?$/.exec(url);
    const entry = match ? entriesBySlug.get(decodeURIComponent(match[1])) : undefined;
    return entry ? [{ entry, excerpt }] : [];
  });
}

export function readEntryFilters(
  searchParams: Pick<URLSearchParams, "get">,
  today: string,
): EntryFilters {
  const costParam = searchParams.get("cost");
  const updatedParam = searchParams.get("updated");
  const cost =
    costParam === "free" || costParam === "paid" || costParam === "unknown"
      ? costParam
      : undefined;
  const updated =
    updatedParam === "30" || updatedParam === "90" || updatedParam === "all"
      ? updatedParam
      : undefined;

  return {
    country: searchParams.get("country") ?? undefined,
    industry: searchParams.get("industry") ?? undefined,
    audience: searchParams.get("audience") ?? undefined,
    cost,
    updated,
    today,
  };
}
