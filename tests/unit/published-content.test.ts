import { describe, expect, it } from "vitest";
import {
  getCategories,
  getChangeLogs,
  getPaths,
  getProviders,
  getPublishedEntries,
} from "@/lib/content";

const expectedEntrySlugs = [
  "ghana-building-materials-conformity",
  "kenya-customs-clearance",
  "kenya-pvoc-building-materials",
  "nigeria-soncap-building-materials",
  "tanzania-pvoc-building-materials",
  "uganda-pvoc-building-materials",
];

const expectedCategoryNames = [
  "进口准入",
  "产品认证",
  "清关申报",
  "关税税费",
  "增值税",
  "原产地",
  "标签包装",
  "质量检验",
  "物流运输",
  "仓储",
  "支付结算",
  "外汇回流",
];

describe("published knowledge base", () => {
  it("has six sourced entries, twelve categories and three valid paths", () => {
    const entries = getPublishedEntries();
    expect(entries.map((entry) => entry.slug).sort()).toEqual(expectedEntrySlugs);
    expect(getCategories().map((category) => category.name)).toEqual(expectedCategoryNames);
    expect(getPaths()).toHaveLength(3);

    for (const entry of entries) {
      expect(entry.status).not.toBe("draft");
      expect(entry.sources.length).toBeGreaterThan(0);
      expect(entry.summary.trim().length).toBeGreaterThan(0);
      expect(entry.scope.trim().length).toBeGreaterThan(0);
      expect(entry.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect([30, 90, 180]).toContain(entry.reviewCycleDays);
      expect(entry.steps.map((step) => step.order)).toEqual(
        entry.steps.map((_, index) => index + 1),
      );

      for (const source of entry.sources) {
        expect(source.url).toMatch(/^https:\/\//);
        expect(source.publisher.trim().length).toBeGreaterThan(0);
        expect(source.title.trim().length).toBeGreaterThan(0);
        expect(source.quote.trim().length).toBeGreaterThan(0);
        expect(source.entryId).toBe(entry.slug);
      }
    }

    for (const route of getPaths()) {
      expect(route.steps.map((step) => step.order)).toEqual(
        route.steps.map((_, index) => index + 1),
      );
      for (const step of route.steps) {
        expect(entries.some((entry) => entry.slug === step.entryId)).toBe(true);
      }
    }
  });

  it("has verifiable non-sponsor providers and creation logs for every entry", () => {
    const entries = getPublishedEntries();
    const providers = getProviders();
    expect(providers.length).toBeGreaterThanOrEqual(3);

    for (const provider of providers) {
      expect(provider.name.trim().length).toBeGreaterThan(0);
      expect(provider.website).toMatch(/^https:\/\//);
      expect(provider.services.length).toBeGreaterThan(0);
      expect(provider.countries.length).toBeGreaterThan(0);
      expect(provider.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(provider.isSponsor).toBe(false);
    }

    const changeLogs = getChangeLogs();
    for (const entry of entries) {
      expect(
        changeLogs.some(
          (log) =>
            log.entryId === entry.slug &&
            log.changeType === "created" &&
            log.before === null &&
            log.after.trim().length > 0 &&
            log.editor.trim().length > 0,
        ),
      ).toBe(true);
    }
  });
});
