"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { filterEntries } from "@/lib/filter";
import { localCalendarDay } from "@/lib/local-date";
import {
  mapPagefindResults,
  readEntryFilters,
  type EntrySearchResult,
} from "@/lib/search";
import type { Entry } from "@/lib/types";
import type { PagefindAPI } from "@/types/pagefind";
import { EmptyState } from "./empty-state";
import { SearchBox } from "./search-box";

interface SearchResultsProps {
  entries: Entry[];
}

type SearchState =
  | { query: string; status: "idle" | "loading" | "error" }
  | { query: string; status: "success"; results: EntrySearchResult[] };

const fieldNames = ["country", "industry", "audience", "cost", "updated"] as const;
let pagefindLoad: Promise<PagefindAPI> | undefined;

function uniqueValues(values: string[][]): string[] {
  return [...new Set(values.flat())].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

function loadPagefind(): Promise<PagefindAPI> {
  if (window.pagefind) return Promise.resolve(window.pagefind);
  if (pagefindLoad) return pagefindLoad;

  pagefindLoad = new Promise<PagefindAPI>((resolve, reject) => {
    const script = document.createElement("script");
    script.type = "module";
    script.dataset.pagefindLoader = "";
    script.textContent = `
      import { destroy, search } from "/pagefind/pagefind.js";
      window.pagefind = { destroy, search };
      document.querySelector("script[data-pagefind-loader]")?.dispatchEvent(new Event("pagefindload"));
    `;
    script.addEventListener(
      "pagefindload",
      () => {
        if (window.pagefind) resolve(window.pagefind);
        else reject(new Error("Pagefind did not initialize"));
      },
      { once: true },
    );
    script.addEventListener("error", () => reject(new Error("Pagefind failed to load")), {
      once: true,
    });
    document.head.append(script);
  }).catch((error: unknown) => {
    pagefindLoad = undefined;
    document.querySelector("script[data-pagefind-loader]")?.remove();
    throw error;
  });

  return pagefindLoad;
}

export function SearchResults({ entries }: SearchResultsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const [today] = useState(() => localCalendarDay());
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [settledState, setState] = useState<SearchState>({ query: "", status: "idle" });
  const requestId = useRef(0);

  useEffect(() => {
    const currentRequest = ++requestId.current;

    if (!query) return;

    async function search() {
      setState({ query, status: "loading" });
      try {
        const pagefind = await loadPagefind();
        if (currentRequest !== requestId.current) return;
        const response = await pagefind.search(query);
        const data = await Promise.all(response.results.map((result) => result.data()));
        if (currentRequest !== requestId.current) return;
        setState({ query, status: "success", results: mapPagefindResults(entries, data) });
      } catch {
        if (currentRequest === requestId.current) setState({ query, status: "error" });
      }
    }

    void search();
    return () => {
      if (requestId.current === currentRequest) requestId.current += 1;
    };
  }, [entries, query, retryAttempt]);

  const state: SearchState =
    settledState.query === query
      ? settledState
      : { query, status: query ? "loading" : "idle" };
  const filters = readEntryFilters(searchParams, today);
  const countries = uniqueValues(entries.map((entry) => entry.countries));
  const industries = uniqueValues(entries.map((entry) => entry.industries));
  const audiences = uniqueValues(entries.map((entry) => entry.audience));
  const hasActiveFilters = fieldNames.some((field) => searchParams.has(field));
  const results = state.status === "success" ? state.results : [];
  const resultsBySlug = new Map(results.map((result) => [result.entry.slug, result]));
  const visibleResults = filterEntries(
    results.map(({ entry }) => entry),
    filters,
  ).flatMap((entry) => {
    const result = resultsBySlug.get(entry.slug);
    return result ? [result] : [];
  });
  const clearHref = `/search/?${new URLSearchParams({ q: query }).toString()}`;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextParams = new URLSearchParams({ q: query });
    for (const field of fieldNames) {
      const value = formData.get(field);
      if (typeof value === "string" && value && !(field === "updated" && value === "all")) {
        nextParams.set(field, value);
      }
    }
    router.push(`${pathname}?${nextParams.toString()}`, { scroll: false });
  }

  return (
    <div className="search-page">
      <SearchBox key={query} initialQuery={query} />

      {!query ? (
        <p className="search-prompt" role="status">
          输入关键词开始搜索。
        </p>
      ) : null}
      {query && state.status === "loading" ? <p role="status">正在搜索…</p> : null}
      {query && state.status === "error" ? (
        <section className="empty-state search-error" data-search-error role="alert">
          <h2>搜索索引不可用，请重试</h2>
          <p>索引加载或搜索执行失败；公开条目未被替代或补造。</p>
          <button
            className="empty-state__clear"
            type="button"
            onClick={() => setRetryAttempt((attempt) => attempt + 1)}
          >
            重试
          </button>
        </section>
      ) : null}

      {query && state.status === "success" ? (
        <div className="catalog-layout search-layout">
          <aside className="catalog-filters" aria-label="搜索结果筛选">
            <details open={hasActiveFilters}>
              <summary>筛选结果</summary>
              <form
                className="filter-form"
                key={searchParams.toString()}
                action={pathname}
                method="get"
                onSubmit={applyFilters}
              >
                <label>
                  国别
                  <select name="country" defaultValue={searchParams.get("country") ?? ""}>
                    <option value="">全部国别</option>
                    {countries.map((country) => (
                      <option value={country} key={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  行业
                  <select name="industry" defaultValue={searchParams.get("industry") ?? ""}>
                    <option value="">全部行业</option>
                    {industries.map((industry) => (
                      <option value={industry} key={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  适用对象
                  <select name="audience" defaultValue={searchParams.get("audience") ?? ""}>
                    <option value="">全部对象</option>
                    {audiences.map((audience) => (
                      <option value={audience} key={audience}>
                        {audience}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  费用
                  <select name="cost" defaultValue={filters.cost ?? ""}>
                    <option value="">全部费用类型</option>
                    <option value="free">官方明确免费</option>
                    <option value="paid">官方列明收费</option>
                    <option value="unknown">官方来源未说明</option>
                  </select>
                </label>
                <label>
                  核验时间
                  <select name="updated" defaultValue={filters.updated ?? "all"}>
                    <option value="all">全部时间</option>
                    <option value="30">近 30 天</option>
                    <option value="90">近 90 天</option>
                  </select>
                </label>
                <button type="submit">应用筛选</button>
              </form>
            </details>
          </aside>

          <section className="search-results" data-search-results aria-label="搜索结果">
            <p className="result-count" aria-live="polite">
              找到 {visibleResults.length} 条与“{query}”相关的公开内容
            </p>
            {visibleResults.length > 0 ? (
              visibleResults.map(({ entry, excerpt }) => (
                <article className="search-result" data-search-result key={entry.slug}>
                  <h2>
                    <Link href={`/e/${entry.slug}/`}>{entry.title}</Link>
                  </h2>
                  <p className="search-result__meta">
                    {entry.countries.join(" / ")} · 核验于 {entry.lastVerified}
                  </p>
                  <p
                    className="search-result__excerpt"
                    dangerouslySetInnerHTML={{ __html: excerpt }}
                  />
                </article>
              ))
            ) : (
              <EmptyState clearHref={clearHref} />
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
