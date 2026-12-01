import { afterEach, describe, expect, it, vi } from "vitest";
import { mapPagefindResults, readEntryFilters } from "@/lib/search";
import type { Entry } from "@/lib/types";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

const entries = [
  {
    slug: "kenya-customs-clearance",
    title: "肯尼亚进口清关申报流程",
  },
  {
    slug: "nigeria-soncap-building-materials",
    title: "尼日利亚建材 SONCAP 合格评定",
  },
] as Entry[];

describe("mapPagefindResults", () => {
  it("maps only public entry URLs and keeps Pagefind's rank and trusted excerpt", () => {
    const results = mapPagefindResults(entries, [
      { url: "/e/nigeria-soncap-building-materials", excerpt: "尼日利亚 <mark>建材</mark>" },
      { url: "/p/kenya-building-materials-clearance/", excerpt: "路径不是公开条目" },
      { url: "/e/kenya-customs-clearance/", excerpt: "肯尼亚 <mark>清关</mark>" },
      { url: "/e/not-published/", excerpt: "不应出现" },
    ]);

    expect(results.map(({ entry }) => entry.slug)).toEqual([
      "nigeria-soncap-building-materials",
      "kenya-customs-clearance",
    ]);
    expect(results[1]?.excerpt).toBe("肯尼亚 <mark>清关</mark>");
  });

  it("maps Pages entry URLs with the configured base path", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { mapPagefindResults: mapPagesResults } = await import("@/lib/search");

    const results = mapPagesResults(entries, [
      { url: "/lgtm/e/nigeria-soncap-building-materials/", excerpt: "尼日利亚 <mark>建材</mark>" },
      { url: "/lgtm/p/kenya-building-materials-clearance/", excerpt: "路径不是公开条目" },
      { url: "/lgtm/e/kenya-customs-clearance/", excerpt: "肯尼亚 <mark>清关</mark>" },
      { url: "/lgtm/e/not-published/", excerpt: "不应出现" },
    ]);

    expect(results).toEqual([
      { entry: entries[1], excerpt: "尼日利亚 <mark>建材</mark>" },
      { entry: entries[0], excerpt: "肯尼亚 <mark>清关</mark>" },
    ]);
  });
});

describe("readEntryFilters", () => {
  it("shares entry filter validation and discards invalid cost and update values", () => {
    const params = new URLSearchParams(
      "q=%E6%B8%85%E5%85%B3&country=KE&industry=%E5%BB%BA%E6%9D%90&cost=invalid&updated=7",
    );

    expect(readEntryFilters(params, "2026-11-28")).toEqual({
      country: "KE",
      industry: "建材",
      today: "2026-11-28",
    });
  });
});
