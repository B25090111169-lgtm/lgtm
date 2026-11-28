import { expect, test } from "@playwright/test";
import { getChangeLogs, getPublishedEntries } from "../../src/lib/content";

const repository = process.env.NEXT_PUBLIC_GITHUB_REPOSITORY?.trim() ?? "";
const entrySlug = "nigeria-soncap-building-materials";

test("entry query selects and displays the new-entry wording", async ({ page }) => {
  await page.goto("/submit/?type=entry");
  await expect(page.getByRole("combobox", { name: "提交类型" })).toHaveValue("entry");
  await expect(page.getByRole("option", { name: "新条目", exact: true })).toBeAttached();
  await expect(page.getByRole("combobox", { name: "提交类型" })).toContainText("新条目");
});


test("trust pages use published content and the complete dated changelog", async ({ page }) => {
  const entries = getPublishedEntries();
  const publicEntrySlugs = new Set(entries.map((entry) => entry.slug));
  const changes = getChangeLogs();
  const sourceCount = entries.reduce((total, entry) => total + entry.sources.length, 0);

  await page.goto("/about/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("关于本知识库");
  await expect(page.getByRole("main")).toContainText("非官方");
  await expect(page.getByRole("main")).toContainText("维护目的");
  await expect(page.locator("[data-about-entry-count]")).toHaveText(String(entries.length));

  await page.goto("/sources/");
  await expect(page.getByRole("main")).toContainText("一手来源优先");
  await expect(page.getByRole("main")).toContainText("原文引用");
  await expect(page.getByRole("main")).toContainText("null");
  await expect(page.locator("[data-source-record]")).toHaveCount(sourceCount);

  await page.goto("/changelog/");
  const items = page.locator("[data-changelog-entry]");
  await expect(items).toHaveCount(changes.length);
  const dates = await items.locator("time").evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("datetime")),
  );
  expect(dates).toEqual([...dates].sort((a, b) => (b ?? "").localeCompare(a ?? "")));
  for (const change of changes) {
    expect(publicEntrySlugs.has(change.entryId)).toBe(true);
    const item = page.locator(
      `[data-changelog-entry="${change.date}-${change.entryId}-${change.changeType}"]`,
    );
    await expect(item).toContainText(change.after);
    await expect(item).toContainText(change.before ?? "无（首次发布）");
    await expect(item).toContainText(change.editor);
    const href = `/e/${change.entryId}/`;
    await expect(item.getByRole("link")).toHaveAttribute("href", href);
    expect((await page.request.get(href)).status()).toBe(200);
  }
});

test("validates required details and HTTPS sources without discarding input", async ({
  page,
}) => {
  await page.goto(`/submit/?type=correction&entry=${entrySlug}`);
  await expect(page.getByRole("combobox", { name: "提交类型" })).toHaveValue("correction");
  await expect(page.getByRole("textbox", { name: "关联条目" })).toHaveValue(entrySlug);

  const description = page.getByRole("textbox", { name: "问题或内容说明" });
  const submit = page.getByRole("button", { name: "提交草稿" });
  await submit.click();
  await expect(page.locator(".form-error")).toHaveText("请填写问题或内容说明");
  await expect(description).toHaveAttribute("aria-invalid", "true");
  await expect(description).toBeFocused();

  await description.fill("这条日期需要复核");
  await page.getByRole("textbox", { name: "来源链接" }).fill("http://example.com/notice");
  await submit.click();
  await expect(page.locator(".form-error")).toHaveText("来源链接必须使用 HTTPS");
  await expect(description).toHaveValue("这条日期需要复核");
  await expect(page.getByRole("textbox", { name: "来源链接" })).toHaveValue(
    "http://example.com/notice",
  );
});

test("unconfigured repository copies a draft and offers manual copy on failure", async ({
  page,
  context,
}) => {
  test.skip(Boolean(repository), "Requires a build without a GitHub repository");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`/submit/?type=correction&entry=${entrySlug}`);
  await page.getByRole("textbox", { name: "问题或内容说明" }).fill("未配置仓库的复制测试");
  await page.getByRole("textbox", { name: "建议修改" }).fill("保留这条建议");
  await page.getByRole("textbox", { name: "来源链接" }).fill("https://example.com/notice");
  await page.getByRole("button", { name: "提交草稿" }).click();

  await expect(page.getByRole("status")).toContainText("草稿已复制，尚未发送");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "未配置仓库的复制测试",
  );
  await expect(page.getByRole("textbox", { name: "问题或内容说明" })).toHaveValue(
    "未配置仓库的复制测试",
  );

  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Clipboard denied")) },
    });
  });
  await page.getByRole("textbox", { name: "问题或内容说明" }).fill("剪贴板失败后的内容");
  await page.getByRole("button", { name: "提交草稿" }).click();

  await expect(page.getByRole("status")).toContainText("尚未发送");
  const manualDraft = page.getByRole("textbox", { name: "手动复制 Issue 草稿" });
  await expect(manualDraft).toBeVisible();
  await expect(manualDraft).toHaveAttribute("readonly", "");
  await expect(manualDraft).toHaveValue(/剪贴板失败后的内容/);
  await expect(manualDraft).toHaveValue(/保留这条建议/);
  await expect(page.getByRole("textbox", { name: "问题或内容说明" })).toHaveValue(
    "剪贴板失败后的内容",
  );
});

test("configured repository opens a safe prefilled issue and handles blocked popups", async ({
  page,
  context,
}) => {
  test.skip(!repository, "Requires a build with NEXT_PUBLIC_GITHUB_REPOSITORY");
  await context.route("https://github.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "<title>GitHub issue</title>" }),
  );
  await page.goto(`/submit/?type=correction&entry=${entrySlug}`);
  await page.getByRole("textbox", { name: "问题或内容说明" }).fill("配置仓库的浏览器测试");
  await page.getByRole("textbox", { name: "建议修改" }).fill("请保留此输入");
  await page.getByRole("textbox", { name: "来源链接" }).fill("https://example.com/evidence");

  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: "提交草稿" }).click();
  const popup = await popupPromise;
  await popup.waitForURL("https://github.com/**");
  const issueUrl = new URL(popup.url());
  expect(issueUrl.origin + issueUrl.pathname).toBe(
    `https://github.com/${repository}/issues/new`,
  );
  expect(issueUrl.searchParams.get("title")).toContain("纠错");
  expect(issueUrl.searchParams.get("title")).toContain(entrySlug);
  expect(issueUrl.searchParams.get("body")).toContain("配置仓库的浏览器测试");
  expect(issueUrl.searchParams.get("body")).toContain("https://example.com/evidence");
  await expect(page.getByRole("status")).toContainText("已在 GitHub 打开，需你确认提交");
  await expect(page.getByRole("textbox", { name: "问题或内容说明" })).toHaveValue(
    "配置仓库的浏览器测试",
  );
  await popup.close();

  await page.evaluate(() => {
    window.open = () => null;
  });
  await page.getByRole("button", { name: "提交草稿" }).click();
  await expect(page.getByRole("status")).toContainText("尚未发送");
  const fallback = page.getByRole("link", { name: "打开预填 GitHub Issue" });
  await expect(fallback).toBeVisible();
  await expect(fallback).toHaveAttribute("target", "_blank");
  await expect(fallback).toHaveAttribute("rel", /noopener/);
  await expect(fallback).toHaveAttribute("rel", /noreferrer/);
  const fallbackUrl = new URL((await fallback.getAttribute("href")) ?? "");
  expect(fallbackUrl.searchParams.get("body")).toContain("请保留此输入");
  await expect(page.getByRole("textbox", { name: "问题或内容说明" })).toHaveValue(
    "配置仓库的浏览器测试",
  );
});
