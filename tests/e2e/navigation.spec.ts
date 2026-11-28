import { expect, test } from "@playwright/test";
import categories from "../../content/categories.json" with { type: "json" };
import paths from "../../content/paths.json" with { type: "json" };
import ghana from "../../content/entries/ghana-building-materials-conformity.json" with { type: "json" };
import kenyaCustoms from "../../content/entries/kenya-customs-clearance.json" with { type: "json" };
import kenyaPvoc from "../../content/entries/kenya-pvoc-building-materials.json" with { type: "json" };
import nigeria from "../../content/entries/nigeria-soncap-building-materials.json" with { type: "json" };
import tanzania from "../../content/entries/tanzania-pvoc-building-materials.json" with { type: "json" };
import uganda from "../../content/entries/uganda-pvoc-building-materials.json" with { type: "json" };

const entries = [ghana, kenyaCustoms, kenyaPvoc, nigeria, tanzania, uganda];
const countries = [...new Set(entries.flatMap((entry) => entry.countries))].sort();
const exportedRoutes = [
  { name: "home", route: "/" },
  ...categories.map((category) => ({ name: `category-${category.slug}`, route: `/c/${category.slug}/` })),
  ...paths.map((path) => ({ name: `path-${path.slug}`, route: `/p/${path.slug}/` })),
  ...entries.map((entry) => ({ name: `entry-${entry.slug}`, route: `/e/${entry.slug}/` })),
  ...countries.map((country) => ({ name: `country-${country}`, route: `/country/${country}/` })),
  { name: "providers", route: "/providers/" },
  { name: "search-clearance", route: "/search/?q=%E6%B8%85%E5%85%B3" },
  { name: "about", route: "/about/" },
  { name: "sources", route: "/sources/" },
  { name: "changelog", route: "/changelog/" },
  { name: "submit", route: "/submit/" },
];

test("route inventory covers every exported page", () => {
  expect(categories).toHaveLength(12);
  expect(paths).toHaveLength(3);
  expect(entries).toHaveLength(6);
  expect(countries).toEqual(["GH", "KE", "NG", "TZ", "UG"]);
  expect(exportedRoutes).toHaveLength(33);
});

for (const { name, route } of exportedRoutes) {
  test(`exported route ${route} has clean rendering and network`, async ({ page }, testInfo) => {
    const consoleErrors: string[] = [];
    const local404s: string[] = [];
    const localOrigin = new URL(testInfo.project.use.baseURL ?? "http://127.0.0.1:7100").origin;
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("response", (response) => {
      if (response.status() === 404 && new URL(response.url()).origin === localOrigin) {
        local404s.push(response.url());
      }
    });

    let network: { requests: number; transferredBytes: number } | undefined;
    if (route === "/" || route === "/e/nigeria-soncap-building-materials/") {
      const requests = new Set<string>();
      let transferredBytes = 0;
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Network.enable");
      cdp.on("Network.requestWillBeSent", (event) => requests.add(event.requestId));
      cdp.on("Network.loadingFinished", (event) => {
        transferredBytes += event.encodedDataLength;
      });
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      network = { requests: requests.size, transferredBytes };
      await cdp.detach();
    } else {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
    }

    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (name === "search-clearance") {
      await expect(page.locator("[data-search-result]")).toContainText([
        "肯尼亚进口清关申报流程",
      ]);
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
    ).toBe(true);
    const remoteImages = await page.locator("img").evaluateAll((images) =>
      images.map((image) => image.getAttribute("src")).filter((src) => /^https?:\/\//.test(src ?? "")),
    );
    expect(remoteImages).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(local404s).toEqual([]);

    await page.screenshot({
      path: testInfo.outputPath(`${name}.png`),
      fullPage: true,
      animations: "disabled",
    });
    await testInfo.attach("acceptance", {
      body: JSON.stringify({ route, viewport: page.viewportSize(), network, consoleErrors, local404s }),
      contentType: "application/json",
    });
  });
}

test("primary navigation, search, filters, and form controls are keyboard focusable", async ({
  page,
}) => {
  await page.goto("/");
  const firstNavigationLink = page.getByRole("navigation", { name: "主导航" }).getByRole("link").first();
  await firstNavigationLink.focus();
  await expect(firstNavigationLink).toBeFocused();
  const search = page.getByRole("searchbox");
  await search.focus();
  await expect(search).toBeFocused();
  await search.fill("清关");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\/\?q=/);
  await expect(page.locator("[data-search-result]").first()).toBeVisible();

  await page.goto("/c/product-certification/");
  const filterDisclosure = page.locator("summary");
  await filterDisclosure.focus();
  await expect(filterDisclosure).toBeFocused();
  await page.keyboard.press("Enter");
  const countryFilter = page.getByRole("combobox", { name: "国别", exact: true });
  await countryFilter.focus();
  await expect(countryFilter).toBeFocused();
  const applyFilter = page.getByRole("button", { name: "应用筛选" });
  await applyFilter.focus();
  await expect(applyFilter).toBeFocused();

  await page.goto("/submit/?type=entry");
  const submitType = page.getByRole("combobox", { name: "提交类型" });
  await submitType.focus();
  await expect(submitType).toBeFocused();
  const description = page.getByRole("textbox", { name: "问题或内容说明" });
  await description.focus();
  await expect(description).toBeFocused();
  const submit = page.getByRole("button", { name: "提交草稿" });
  await submit.focus();
  await expect(submit).toBeFocused();
});

for (const width of [375, 768, 1024]) {
  test(`layout spot checks remain contained at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [name, route] of [
      ["home", "/"],
      ["entry", "/e/nigeria-soncap-building-materials/"],
      ["providers", "/providers/"],
      ["submit", "/submit/?type=entry"],
    ] as const) {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      ).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(`${name}-${width}.png`),
        fullPage: true,
        animations: "disabled",
      });
    }
  });
}
