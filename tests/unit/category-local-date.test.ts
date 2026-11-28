import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntryFilters } from "@/components/entry-filters";
import { getPublishedEntries } from "@/lib/content";
import type { Entry } from "@/lib/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/c/product-certification/",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams("updated=30"),
}));

const originalTimezone = process.env.TZ;

afterEach(() => {
  vi.useRealTimers();
  if (originalTimezone === undefined) delete process.env.TZ;
  else process.env.TZ = originalTimezone;
});

describe("category filter local date", () => {
  it("uses the browser-local calendar day at a UTC boundary", () => {
    process.env.TZ = "Pacific/Kiritimati";
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-28T16:30:00.000Z"));
    const entries = getPublishedEntries().filter(
      (entry) => entry.categoryId === "product-certification",
    );
    const filters = EntryFilters as ComponentType<{
      entries: Entry[];
      categorySlug: string;
      today?: string;
    }>;

    const html = renderToStaticMarkup(
      createElement(filters, {
        entries,
        categorySlug: "product-certification",
        today: "2026-12-28",
      }),
    );

    expect(entries).toHaveLength(4);
    expect(html).toContain("当前显示 0 条");
  });
});
