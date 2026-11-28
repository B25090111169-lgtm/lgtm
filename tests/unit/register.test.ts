import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EntryCard } from "@/components/entry-card";
import type { Entry } from "@/lib/types";

const entry = {
  slug: "nigeria-soncap-building-materials",
  title: "尼日利亚建材 SONCAP 合格评定",
  categoryId: "product-certification",
  countries: ["NG"],
  industries: ["ceramics", "steel"],
  summary: "受监管建材须按适用路线完成合格评定。",
  lastVerified: "2026-01-01",
  reviewCycleDays: 90,
  status: "published",
} as Entry;

describe("verification register", () => {
  it("renders title, country, category, industry, date, and status as six ordered cells", () => {
    const html = renderToStaticMarkup(createElement(EntryCard, { entry }));
    const columns = [
      "entry-card__title",
      "entry-card__country",
      "entry-card__category",
      "entry-card__industry",
      "entry-card__date",
      "entry-card__status",
    ];
    const positions = columns.map((column) => html.indexOf(column));

    expect(positions.every((position) => position >= 0)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(html.match(/class="entry-card__field /g)).toHaveLength(5);
    expect(html.match(/<time/g)).toHaveLength(1);
    expect(html).toContain('dateTime="2026-01-01"');
    expect(html).toContain("2026-01-01");
    expect(html).toContain("review-badge--");
    expect(html).not.toContain("review-badge__date");
  });

  it("keeps rows stacked at 64rem and shares six tracks only at the wide breakpoint", () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf8");
    const tracks = css.match(/--register-columns:\s*([^;]+);/)?.[1] ?? "";
    expect(tracks.match(/minmax\(/g)).toHaveLength(6);

    const catalogStart = css.indexOf("@media (min-width: 64rem)");
    const registerStart = css.indexOf("@media (min-width: 80rem)");
    expect(catalogStart).toBeGreaterThanOrEqual(0);
    expect(registerStart).toBeGreaterThan(catalogStart);

    const intermediate = css.slice(catalogStart, registerStart);
    expect(intermediate).toContain(".catalog-layout");
    expect(intermediate).not.toContain(".entry-card__link");

    const wide = css.slice(registerStart);
    expect(wide).toContain(".entry-card__link,");
    expect(wide).toContain(".verification-register__header");
    expect(wide).toContain("grid-template-columns: var(--register-columns)");
  });
});
