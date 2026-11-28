import { describe, expect, it } from "vitest";
import { filterEntries } from "@/lib/filter";
import type { Entry } from "@/lib/types";

const nigeriaEntry = {
  slug: "nigeria-ceramics",
  countries: ["NG", "GH"],
  industries: ["ceramics", "steel"],
  audience: ["factory", "soho"],
  cost: "免费",
  lastVerified: "2026-06-15",
} as Entry;

const kenyaEntry = {
  slug: "kenya-steel",
  countries: ["KE"],
  industries: ["steel"],
  audience: ["soho"],
  cost: "USD 100",
  lastVerified: "2026-04-15",
} as Entry;

const entries = [nigeriaEntry, kenyaEntry];

describe("filterEntries", () => {
  it("combines fields with AND and values within an entry field with OR", () => {
    expect(
      filterEntries(entries, {
        country: "NG",
        industry: "ceramics",
        audience: "factory",
        today: "2026-06-30",
      }).map((entry) => entry.slug),
    ).toEqual(["nigeria-ceramics"]);

    expect(
      filterEntries(entries, {
        country: "NG",
        industry: "ceramics",
        audience: "soho",
        today: "2026-06-30",
      }).map((entry) => entry.slug),
    ).toEqual(["nigeria-ceramics"]);

    expect(
      filterEntries(entries, {
        country: "KE",
        industry: "ceramics",
        audience: "factory",
        today: "2026-06-30",
      }),
    ).toEqual([]);
  });

  it("classifies free, paid, and missing cost values", () => {
    const unknownCost = { ...kenyaEntry, slug: "unknown-cost", cost: null };
    const fixtures = [nigeriaEntry, kenyaEntry, unknownCost];

    expect(
      filterEntries(fixtures, { cost: "free", today: "2026-06-30" }).map(
        (entry) => entry.slug,
      ),
    ).toEqual(["nigeria-ceramics"]);
    expect(
      filterEntries(fixtures, { cost: "paid", today: "2026-06-30" }).map(
        (entry) => entry.slug,
      ),
    ).toEqual(["kenya-steel"]);
    expect(
      filterEntries(fixtures, { cost: "unknown", today: "2026-06-30" }).map(
        (entry) => entry.slug,
      ),
    ).toEqual(["unknown-cost"]);
  });

  it("applies 30-day and 90-day cutoffs while all disables the date filter", () => {
    expect(
      filterEntries(entries, { updated: "30", today: "2026-06-30" }).map(
        (entry) => entry.slug,
      ),
    ).toEqual(["nigeria-ceramics"]);
    expect(
      filterEntries(entries, { updated: "90", today: "2026-06-30" }).map(
        (entry) => entry.slug,
      ),
    ).toEqual(["nigeria-ceramics", "kenya-steel"]);
    expect(
      filterEntries(entries, { updated: "all", today: "2026-06-30" }),
    ).toEqual(entries);
  });

  it("includes the cutoff day and preserves input order when no filters apply", () => {
    const onCutoff = { ...kenyaEntry, lastVerified: "2026-05-31" };
    expect(
      filterEntries([onCutoff], { updated: "30", today: "2026-06-30" }),
    ).toEqual([onCutoff]);
    expect(filterEntries(entries, { today: "2026-06-30" })).toEqual(entries);
  });
});
