import { expect, test } from "@playwright/test";
import { getPublishedEntries } from "../../src/lib/content";

test("real duplicate source records hydrate without duplicate React keys", async ({ page }) => {
  const entries = getPublishedEntries();
  const records = entries.flatMap((entry) =>
    entry.sources.map((source) => ({ entry, source })),
  );
  const legacyKeys = records.map(
    ({ entry, source }) => `${entry.slug}-${source.url}-${source.title}`,
  );
  expect(new Set(legacyKeys).size).toBeLessThan(legacyKeys.length);

  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await page.goto("/sources/", { waitUntil: "networkidle" });

  await expect(page.locator("[data-source-record]")).toHaveCount(records.length);
  expect(consoleErrors).toEqual([]);
});
