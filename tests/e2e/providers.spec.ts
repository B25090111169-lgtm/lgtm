import path from "node:path";
import { test, expect, type Page } from "@playwright/test";
import { build } from "esbuild";
import providers from "../../content/providers.json" with { type: "json" };
import type { Provider } from "../../src/lib/types";

const comparisonRows = [
  "name",
  "type",
  "countries",
  "services",
  "pricing",
  "verified",
  "sponsor",
];

async function renderProviderFixture(page: Page, fixtureProviders: Provider[]) {
  const result = await build({
    absWorkingDir: process.cwd(),
    stdin: {
      contents: `
        import { createElement } from "react";
        import { createRoot } from "react-dom/client";
        import { ProviderDirectory } from "./src/components/provider-directory";
        const providers = ${JSON.stringify(fixtureProviders)};
        createRoot(document.getElementById("root")).render(
          createElement(ProviderDirectory, { providers })
        );
      `,
      resolveDir: process.cwd(),
      sourcefile: "provider-fixture.tsx",
      loader: "tsx",
    },
    alias: { "@": path.resolve(process.cwd(), "src") },
    bundle: true,
    write: false,
    platform: "browser",
    format: "iife",
    jsx: "automatic",
    logLevel: "silent",
  });
  const bundle = result.outputFiles[0]?.text;
  expect(bundle).toBeDefined();
  await page.setContent(
    '<!doctype html><html lang="zh-CN"><body><div id="root"></div></body></html>',
  );
  await page.addScriptTag({ content: bundle });
  await expect(page.locator("[data-provider-card]")).toHaveCount(fixtureProviders.length);
}

test("country and service filters combine with AND and expose a clearable empty state", async ({
  page,
}) => {
  await page.goto("/providers/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("服务商目录");
  await expect(page.locator("[data-provider-card]")).toHaveCount(providers.length);

  await page.getByRole("combobox", { name: "国家", exact: true }).selectOption("NG");
  await expect(page.locator("[data-provider-card]")).toHaveCount(2);
  await expect(page.locator("[data-provider-results]")).toContainText("Intertek");
  await expect(page.locator("[data-provider-results]")).toContainText("Cotecna");
  await expect(page.locator("[data-provider-results]")).not.toContainText("SGS");

  await page
    .getByRole("combobox", { name: "服务", exact: true })
    .selectOption({ label: "CoC 签发" });
  await expect(page.locator("[data-provider-card]")).toHaveCount(1);
  await expect(page.locator("[data-provider-card]")).toContainText("Cotecna");

  await page
    .getByRole("combobox", { name: "服务", exact: true })
    .selectOption({ label: "PVoC 申请受理" });
  await expect(page.locator("[data-provider-card]")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "没有找到匹配服务商" })).toBeVisible();
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(page.locator("[data-provider-card]")).toHaveCount(providers.length);
  await expect(page.getByRole("combobox", { name: "国家", exact: true })).toHaveValue("");
  await expect(page.getByRole("combobox", { name: "服务", exact: true })).toHaveValue("");
});

test("three real providers can be compared and removed in the exported page", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/providers/");
  await expect(page.getByText("尚未选择服务商", { exact: false })).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);

  for (const provider of providers) {
    await page.getByRole("checkbox", { name: `比较 ${provider.name}`, exact: true }).check();
  }

  const table = page.getByRole("table", { name: "服务商横向比对" });
  await expect(table).toBeVisible();
  await expect(table.locator("[data-compare-provider]")).toHaveCount(3);
  expect(
    await table
      .locator("[data-compare-row]")
      .evaluateAll((rows) => rows.map((row) => row.getAttribute("data-compare-row"))),
  ).toEqual(comparisonRows);
  for (const provider of providers) {
    await expect(table).toContainText(provider.name);
    await expect(table).toContainText(provider.verifiedAt);
  }
  await expect(table).toContainText("收费模式");
  await expect(table).toContainText("非赞助商");
  for (const provider of providers) {
    const removeButton = page.getByRole("button", { name: `移除 ${provider.name}`, exact: true });
    const bounds = await removeButton.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);

  await page.getByRole("button", { name: "移除 Intertek", exact: true }).click();
  await expect(table.locator("[data-compare-provider]")).toHaveCount(2);
  await expect(table).not.toContainText("Intertek");
  await expect(
    page.getByRole("checkbox", { name: "比较 Intertek", exact: true }),
  ).not.toBeChecked();
  await page.getByRole("checkbox", { name: "比较 Intertek", exact: true }).check();
  await expect(table.locator("[data-compare-provider]")).toHaveCount(3);
});

test("a fourth unselected provider is disabled until one selection is removed", async ({
  page,
}) => {
  const fourth: Provider = {
    ...providers[0],
    id: "fixture-fourth",
    name: "第四家测试服务商",
  };
  await renderProviderFixture(page, [...providers, fourth]);

  for (const provider of providers) {
    await page.getByRole("checkbox", { name: `比较 ${provider.name}`, exact: true }).check();
  }
  const fourthCheckbox = page.getByRole("checkbox", {
    name: `比较 ${fourth.name}`,
    exact: true,
  });
  await expect(fourthCheckbox).toBeDisabled();
  await expect(page.getByText("已选择 3 家，最多可比较 3 家", { exact: false })).toBeVisible();

  await page.getByRole("button", { name: "移除 SGS", exact: true }).click();
  await expect(fourthCheckbox).toBeEnabled();
  await fourthCheckbox.check();
  await expect(fourthCheckbox).toBeChecked();
  await expect(page.getByRole("table").locator("[data-compare-provider]")).toHaveCount(3);
});

test("selection is keyboard accessible and every external link is safe HTTPS", async ({
  page,
}) => {
  await page.goto("/providers/");
  const firstCheckbox = page.getByRole("checkbox", {
    name: `比较 ${providers[0].name}`,
    exact: true,
  });
  await firstCheckbox.focus();
  await expect(firstCheckbox).toBeFocused();
  await page.keyboard.press("Space");
  await expect(firstCheckbox).toBeChecked();

  const links = page.locator("[data-provider-card] a");
  await expect(links).toHaveCount(providers.length);
  for (const [index, provider] of providers.entries()) {
    const link = links.nth(index);
    await expect(link).toHaveAttribute("href", provider.website);
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noreferrer");
    await expect(page.locator("[data-provider-card]").nth(index)).toContainText(
      provider.verifiedAt,
    );
    await expect(page.locator("[data-provider-card]").nth(index)).toContainText("非赞助商");
  }
});
