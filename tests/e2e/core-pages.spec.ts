import { test, expect } from "@playwright/test";
import changeLogs from "../../content/changelogs.json" with { type: "json" };

test.use({ baseURL: process.env.BASE_URL ?? "http://127.0.0.1:3000" });

test("home derives its catalog, paths, changes, and latest entries from content", async ({
  page,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const todayTime = Date.parse(`${today}T00:00:00Z`);
  const cutoffTime = todayTime - 7 * 86_400_000;
  const expectedRecentChanges = changeLogs.filter((change) => {
    const changeTime = Date.parse(`${change.date}T00:00:00Z`);
    return changeTime >= cutoffTime && changeTime <= todayTime;
  });

  await page.goto("/");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "非洲建材出海决策知识库",
  );
  await expect(page.locator("a[href^='/c/']")).toHaveCount(12);
  await expect(page.locator("a[href^='/p/']")).toHaveCount(4);
  await expect(page.locator("[data-home-paths] a")).toHaveCount(3);
  await expect(page.locator("[data-home-changes] li")).toHaveCount(expectedRecentChanges.length);
  await expect(page.locator("[data-home-latest] article")).toHaveCount(5);
  await expect(page.locator("[data-home-latest] article").first()).toContainText(
    "2026-11-28",
  );
  for (const change of expectedRecentChanges) {
    await expect(page.locator("[data-home-changes]")).toContainText(change.after);
  }
});

test("category filters work in exported HTML and preserve shareable URLs", async ({ page }) => {
  await page.goto("/c/product-certification/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("产品认证");
  await expect(page.locator("[data-category-results] article")).toHaveCount(4);
  await expect(page.locator("details")).toBeVisible();

  await page.locator("summary").click();
  await page.getByRole("combobox", { name: "国别", exact: true }).selectOption("KE");
  await page.getByRole("button", { name: "应用筛选" }).click();
  await expect(page).toHaveURL(/\/c\/product-certification\/\?country=KE$/);
  await expect(page.locator("[data-category-results] article")).toHaveCount(1);
  await expect(page.locator("[data-category-results]")).toContainText(
    "肯尼亚建材 PVoC 合格评定",
  );

  await page.goto("/c/product-certification/?country=NG");
  await expect(page.locator("[data-category-results] article")).toHaveCount(1);
  await expect(page.locator("[data-category-results]")).toContainText(
    "尼日利亚建材 SONCAP 合格评定",
  );
  await expect(page.getByRole("combobox", { name: "国别", exact: true })).toHaveValue("NG");

  await page.getByRole("combobox", { name: "费用", exact: true }).selectOption("free");
  await page.getByRole("button", { name: "应用筛选" }).click();
  await expect(page).toHaveURL(/country=NG/);
  await expect(page).toHaveURL(/cost=free/);
  await expect(page.getByRole("heading", { name: "没有找到匹配内容" })).toBeVisible();
});

test("home and core entry content render in the binding order", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.locator("a[href^='/c/']")).toHaveCount(12);
  await page.goto("/e/nigeria-soncap-building-materials/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("尼日利亚");
  await expect(page.getByText("官方来源", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /发现错误/ })).toHaveAttribute(
    "href",
    /type=correction/,
  );
  expect(
    await page
      .locator("[data-entry-section]")
      .evaluateAll((sections) => sections.map((section) => section.getAttribute("data-entry-section"))),
  ).toEqual(["summary", "scope", "steps", "cost-duration", "sources", "pitfalls", "related"]);
  await expect(page.locator("[data-entry-section='steps'] li")).toHaveCount(4);
  await expect(page.locator("[data-entry-section='steps'] li").first()).toContainText("第 1 步");
  await expect(page.locator("[data-entry-section='sources'] a").first()).toHaveAttribute(
    "href",
    "https://son.gov.ng/soncap-faq/",
  );
  await expect(page.getByRole("link", { name: /发现错误/ })).toHaveAttribute(
    "href",
    "/submit/?type=correction&entry=nigeria-soncap-building-materials",
  );
  await expect(page).toHaveTitle(/尼日利亚建材 SONCAP 合格评定/);
});

test("null costs and durations use the required wording and related entries render", async ({
  page,
}) => {
  await page.goto("/e/kenya-customs-clearance/");
  await expect(page.locator("[data-entry-section='cost-duration']")).toContainText(
    "官方来源未说明",
  );
  await expect(
    page.locator("[data-entry-section='cost-duration']").getByText("官方来源未说明", {
      exact: true,
    }),
  ).toHaveCount(2);
  await expect(page.locator("[data-entry-section='related'] article")).toHaveCount(1);
  await expect(page.locator("[data-entry-section='related']")).toContainText(
    "肯尼亚建材 PVoC 合格评定",
  );
});

test("country pages always expose four topical sections and explicit empty states", async ({
  page,
}) => {
  await page.goto("/country/NG/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("尼日利亚");
  expect(
    await page
      .locator("main > section[data-country-section]")
      .evaluateAll((sections) =>
        sections.map((section) => section.getAttribute("data-country-section")),
      ),
  ).toEqual(["access", "tax", "logistics", "payment"]);
  await expect(page.locator("[data-country-section='access'] article")).toHaveCount(1);
  for (const section of ["tax", "logistics", "payment"]) {
    await expect(
      page.locator(`[data-country-section='${section}']`).getByRole("heading", {
        name: "没有找到匹配内容",
      }),
    ).toBeVisible();
  }
});

test("path steps retain their order, notes, costs, durations, and review status", async ({
  page,
}) => {
  await page.goto("/p/kenya-building-materials-clearance/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("肯尼亚建材清关");
  const steps = page.locator("[data-path-step]");
  await expect(steps).toHaveCount(2);
  await expect(steps.nth(0)).toContainText("第 1 步");
  await expect(steps.nth(0)).toContainText("确认出口国是否属于 PVoC 覆盖范围");
  await expect(steps.nth(1)).toContainText("第 2 步");
  await expect(steps.nth(1)).toContainText("准备 IDF、CoC 及商业和运输单证");
  await expect(steps.nth(1)).toContainText("官方来源未说明");
  await expect(steps.nth(1).locator(".review-badge__status")).toBeVisible();
  await expect(steps.nth(1).getByRole("link")).toHaveAttribute(
    "href",
    "/e/kenya-customs-clearance/",
  );
});

for (const route of [
  "/e/not-a-real-entry/",
  "/c/not-a-real-category/",
  "/country/ZZ/",
  "/p/not-a-real-path/",
]) {
  test(`unknown route ${route} returns a real not-found response`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("link", { name: /返回首页/ })).toBeVisible();
  });
}
