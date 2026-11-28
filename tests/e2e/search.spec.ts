import { test, expect } from "@playwright/test";

test("searches the real Pagefind index, highlights excerpts, filters, and restores URLs", async ({
  page,
  browser,
}) => {
  const indexResponse = page.waitForResponse(
    (response) =>
      response.url().endsWith("/pagefind/pagefind.js") && response.status() === 200,
  );
  await page.goto("/");
  await page.getByRole("searchbox").fill("清关");
  await page.getByRole("button", { name: "搜索", exact: true }).click();
  await indexResponse;

  await expect(page).toHaveURL(/\/search\/\?q=/);
  await expect(page.getByRole("searchbox")).toHaveValue("清关");
  const results = page.locator("[data-search-result]");
  await expect(results).toContainText(["肯尼亚进口清关申报流程"]);
  await expect(page.getByRole("link", { name: "肯尼亚进口清关申报流程" })).toHaveAttribute(
    "href",
    "/e/kenya-customs-clearance/",
  );
  await expect(results.locator("mark").first()).toBeVisible();
  const initialCount = await results.count();
  expect(initialCount).toBeGreaterThan(0);

  await page.getByText("筛选结果", { exact: true }).click();
  await page.getByRole("combobox", { name: "国别", exact: true }).selectOption("NG");
  await page.getByRole("button", { name: "应用筛选" }).click();
  await expect(page).toHaveURL(/q=/);
  await expect(page).toHaveURL(/country=NG/);
  await expect(page.locator("[data-search-result]")).toHaveCount(1);
  await expect(page.locator("[data-search-result]")).toContainText(
    "尼日利亚建材 SONCAP 合格评定",
  );
  expect(await page.locator("[data-search-result]").count()).toBeLessThan(initialCount);
  await expect(page.locator("[data-search-results] .result-count")).toContainText("1 条");

  const sharedUrl = page.url();
  const restoredPage = await browser.newPage();
  await restoredPage.goto(sharedUrl);
  await expect(restoredPage.getByRole("searchbox")).toHaveValue("清关");
  await expect(restoredPage.getByRole("combobox", { name: "国别", exact: true })).toHaveValue(
    "NG",
  );
  await expect(restoredPage.locator("[data-search-result]")).toContainText(
    "尼日利亚建材 SONCAP 合格评定",
  );
  await restoredPage.close();
});

test("indexes a term unique to long-form body Markdown", async ({ page }) => {
  const phrase = "不应扩展为永久安排";
  const query = `"${phrase}"`;
  await page.goto(`/search/?q=${encodeURIComponent(query)}`);
  await expect(page.locator("[data-search-result]")).toHaveCount(1);
  await expect(page.locator("[data-search-result]")).toContainText(
    "乌干达建材 PVoC 与进口检验衔接",
  );
  expect(
    (await page.locator("[data-search-result] mark").allTextContents()).join(""),
  ).toContain(phrase);
  await expect(
    page.getByRole("link", { name: "乌干达建材 PVoC 与进口检验衔接" }),
  ).toHaveAttribute("href", "/e/uganda-pvoc-building-materials/");
});

test("shows a clearable empty state for a query with no matches", async ({ page }) => {
  const query = "无匹配香蕉量子龘";
  await page.goto(`/search/?q=${encodeURIComponent(query)}`);
  await expect(page.getByRole("heading", { name: "没有找到匹配内容" })).toBeVisible();
  await expect(page.locator("[data-search-result]")).toHaveCount(0);
  const clear = page.getByRole("link", { name: "清除筛选", exact: true });
  await expect(clear).toBeVisible();
  await expect(clear).toHaveAttribute("href", new RegExp(encodeURIComponent(query)));
});

test("does not request the index for an empty query", async ({ page }) => {
  let indexRequests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/pagefind/pagefind.js")) indexRequests += 1;
  });
  await page.goto("/search/");
  await expect(page.getByText("输入关键词开始搜索。", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "搜索", exact: true })).toBeDisabled();
  expect(indexRequests).toBe(0);
});

test("offers retry after an index failure and then searches the real index", async ({ page }) => {
  await page.route("**/pagefind/pagefind.js", (route) => route.abort());
  await page.goto("/search/?q=%E6%B8%85%E5%85%B3");
  await expect(page.locator("[data-search-error]")).toContainText("搜索索引不可用，请重试");
  await page.unroute("**/pagefind/pagefind.js");
  await page.getByRole("button", { name: "重试", exact: true }).click();
  await expect(page.locator("[data-search-result]")).toContainText([
    "肯尼亚进口清关申报流程",
  ]);
  await expect(page.locator("[data-search-error]")).toHaveCount(0);
});

test("discards a stale slow query and keeps the search box aligned with the URL", async ({
  page,
}) => {
  await page.goto("/search/?q=%E6%B8%85%E5%85%B3");
  await expect(page.locator("[data-search-result]").first()).toBeVisible();
  await page.evaluate(() => {
    if (!window.pagefind) throw new Error("Pagefind was not loaded");
    const originalSearch = window.pagefind.search.bind(window.pagefind);
    window.pagefind.search = async (query) => {
      if (query === "建材") {
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      return originalSearch(query);
    };
    history.pushState(null, "", "/search/?q=%E5%BB%BA%E6%9D%90");
    setTimeout(() => history.pushState(null, "", "/search/?q=SONCAP"), 50);
  });

  await expect(page).toHaveURL(/q=SONCAP$/);
  await expect(page.getByRole("searchbox")).toHaveValue("SONCAP");
  await expect(page.locator("[data-search-result]")).toHaveCount(1);
  await expect(page.locator("[data-search-result]")).toContainText(
    "尼日利亚建材 SONCAP 合格评定",
  );
  await page.waitForTimeout(350);
  await expect(page.locator("[data-search-result]")).toHaveCount(1);
  await expect(page.locator("[data-search-result]")).toContainText("SONCAP");
});
