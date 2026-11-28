"use client";

import { useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { filterEntries } from "@/lib/filter";
import { localCalendarDay } from "@/lib/local-date";
import type { Entry } from "@/lib/types";
import { EmptyState } from "./empty-state";
import { EntryCard } from "./entry-card";

interface EntryFiltersProps {
  entries: Entry[];
  categorySlug: string;
}

const fieldNames = ["country", "industry", "audience", "cost", "updated"] as const;

function uniqueValues(values: string[][]): string[] {
  return [...new Set(values.flat())].sort((a, b) => a.localeCompare(b, "zh-CN"));
}

export function EntryFilters({ entries, categorySlug }: EntryFiltersProps) {
  const [today] = useState(() => localCalendarDay());
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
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
  const filteredEntries = filterEntries(entries, {
    country: searchParams.get("country") ?? undefined,
    industry: searchParams.get("industry") ?? undefined,
    audience: searchParams.get("audience") ?? undefined,
    cost,
    updated,
    today,
  });
  const countries = uniqueValues(entries.map((entry) => entry.countries));
  const industries = uniqueValues(entries.map((entry) => entry.industries));
  const audiences = uniqueValues(entries.map((entry) => entry.audience));
  const hasActiveFilters = fieldNames.some((field) => searchParams.has(field));
  const clearHref = `/c/${categorySlug}/`;

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextParams = new URLSearchParams();
    for (const field of fieldNames) {
      const value = formData.get(field);
      if (typeof value === "string" && value && !(field === "updated" && value === "all")) {
        nextParams.set(field, value);
      }
    }
    const nextQuery = nextParams.toString();
    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  }

  return (
    <div className="catalog-layout">
      <aside className="catalog-filters" aria-label="条目筛选">
        <details open={hasActiveFilters}>
          <summary>筛选条目</summary>
          <form
            className="filter-form"
            key={query}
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
              <select name="cost" defaultValue={cost ?? ""}>
                <option value="">全部费用类型</option>
                <option value="free">官方明确免费</option>
                <option value="paid">官方列明收费</option>
                <option value="unknown">官方来源未说明</option>
              </select>
            </label>
            <label>
              核验时间
              <select name="updated" defaultValue={updated ?? "all"}>
                <option value="all">全部时间</option>
                <option value="30">近 30 天</option>
                <option value="90">近 90 天</option>
              </select>
            </label>
            <button type="submit">应用筛选</button>
          </form>
        </details>
      </aside>

      <div className="verification-register" data-category-results>
        <p className="result-count" aria-live="polite">
          当前显示 {filteredEntries.length} 条
        </p>
        {filteredEntries.length > 0 ? (
          <>
            <div className="verification-register__header" aria-hidden="true">
              <span>事项与摘要</span>
              <span>国别</span>
              <span>分类</span>
              <span>行业</span>
              <span>核验日期</span>
              <span>状态</span>
            </div>
            {filteredEntries.map((entry) => (
              <EntryCard entry={entry} key={entry.slug} />
            ))}
          </>
        ) : (
          <EmptyState clearHref={clearHref} />
        )}
      </div>
    </div>
  );
}
