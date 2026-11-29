import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import RootLayout from "@/app/layout";
import { EmptyState } from "@/components/empty-state";
import { EntryCard } from "@/components/entry-card";
import { ReviewBadge } from "@/components/review-badge";
import { SearchBox } from "@/components/search-box";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SourceList } from "@/components/source-list";
import type { Entry, Source } from "@/lib/types";

const entry = {
  slug: "nigeria-soncap-building-materials",
  title: "尼日利亚建材 SONCAP 合格评定",
  categoryId: "product-certification",
  countries: ["NG"],
  industries: ["ceramics", "steel"],
  audience: ["factory"],
  summary: "受监管建材须按适用路线完成合格评定。",
  lastVerified: "2026-01-01",
  reviewCycleDays: 90,
  status: "published",
} as Entry;

const sources: Source[] = [
  {
    entryId: entry.slug,
    publisher: "Standards Organisation of Nigeria",
    title: "SONCAP Guidelines",
    url: "https://son.gov.ng/soncap/",
    publishedAt: null,
    quote: "Original compliance guidance.",
  },
  {
    entryId: entry.slug,
    publisher: "Official Gazette",
    title: "Import Procedure",
    url: "https://example.gov.ng/procedure/",
    publishedAt: "2026-01-15",
    quote: "Original import procedure.",
  },
];

function render<P extends object>(component: React.ComponentType<P>, props?: P) {
  return renderToStaticMarkup(createElement(component, props as P));
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("application shell", () => {
  it("links header navigation only to existing or planned routes", () => {
    const html = render(SiteHeader);
    for (const href of [
      "/",
      "/country/NG",
      "/p/nigeria-building-materials-import",
      "/providers",
      "/about",
    ]) {
      expect(html).toContain(`href="${href}"`);
    }
    expect(html).toContain('aria-label="主导航"');
    expect(html).not.toContain('href="#"');
  });

  it("links source rules, changelog, and submission in the footer", () => {
    const html = render(SiteFooter);
    expect(html).toContain('href="/sources"');
    expect(html).toContain('href="/changelog"');
    expect(html).toContain('href="/submit"');
  });

  it("uses Chinese metadata and provides a skip link around page content", () => {
    const html = render(RootLayout, {
      params: Promise.resolve({}),
      children: createElement("p", null, "正文"),
    });
    expect(html).toContain('lang="zh-CN"');
    expect(html).toContain('href="#main-content"');
    expect(html).toContain('id="main-content"');
    expect(html).toContain("正文");
  });
});

describe("SearchBox", () => {
  it("submits a named query to the search route and disables empty submission", () => {
    const html = render(SearchBox);
    expect(html).toContain('action="/search/"');
    expect(html).toContain('method="get"');
    expect(html).toContain('type="search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("搜索知识库");
    expect(html).toContain("disabled");
  });

  it("uses the Pages prefix for native form submission", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { SearchBox: PagesSearchBox } = await import("@/components/search-box");
    const html = render(PagesSearchBox);

    expect(html).toContain('action="/lgtm/search/"');
    expect(html).not.toContain('action="/lgtm/lgtm/search/"');
  });

  it("enables submission for a populated initial query", () => {
    const html = render(SearchBox, { initialQuery: "清关" });
    expect(html).toContain('value="清关"');
    expect(html).not.toContain("disabled");
  });
});

describe("ReviewBadge", () => {
  it("calculates the initial state at build time and shows the verification date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-31T12:00:00Z"));
    const current = render(ReviewBadge, { entry });
    expect(current).toContain("已核验");
    expect(current).toContain("2026-01-01");
    expect(current).toContain('dateTime="2026-01-01"');

    vi.setSystemTime(new Date("2026-04-01T12:00:00Z"));
    expect(render(ReviewBadge, { entry })).toContain("待复核");
  });

  it("maps expired and draft states to permitted Chinese labels", () => {
    expect(render(ReviewBadge, { entry: { ...entry, status: "expired" } })).toContain(
      "已失效",
    );
    expect(render(ReviewBadge, { entry: { ...entry, status: "draft" } })).toContain(
      "待复核",
    );
  });
});

describe("EntryCard", () => {
  it("makes the complete ruled row a link and exposes catalog metadata", () => {
    const html = render(EntryCard, { entry });
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/e/nigeria-soncap-building-materials"');
    expect(html).toContain(entry.summary);
    expect(html).toContain("NG");
    expect(html).toContain("ceramics");
    expect(html).toContain("steel");
    expect(html).toContain("product-certification");
    expect(html).toContain("review-badge");
  });
});

describe("SourceList", () => {
  it("renders publishers, titles, dates, quotations, and safe external links", () => {
    const html = render(SourceList, { sources });
    expect(html).toContain("Standards Organisation of Nigeria");
    expect(html).toContain("SONCAP Guidelines");
    expect(html).toContain("发布日期未注明");
    expect(html).toContain("2026-01-15");
    expect(html).toContain("Original compliance guidance.");
    expect(html).toContain('href="https://son.gov.ng/soncap/"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noreferrer"');
    expect(html).toContain("新标签页");
  });
});

describe("EmptyState", () => {
  it("offers filter clearing when a clear route is supplied", () => {
    const html = render(EmptyState, { clearHref: "/c/product-certification/" });
    expect(html).toContain("清除筛选");
    expect(html).toContain('href="/c/product-certification"');
    expect(html).not.toContain("返回首页");
  });

  it("otherwise offers a working home route", () => {
    const html = render(EmptyState);
    expect(html).toContain("返回首页");
    expect(html).toContain('href="/"');
  });
});
