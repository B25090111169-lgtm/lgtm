import { expect, test } from "@playwright/test";

const repository = process.env.NEXT_PUBLIC_GITHUB_REPOSITORY?.trim() ?? "";

test("literal owner/repo stays copy-only, opens no popup, and preserves input", async ({
  page,
  context,
}) => {
  test.skip(repository !== "owner/repo", "Requires a build with the literal placeholder");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const popups: string[] = [];
  page.on("popup", (popup) => popups.push(popup.url()));

  await page.goto("/submit/?type=correction&entry=kenya-pvoc-building-materials");
  await page.getByRole("textbox", { name: "问题或内容说明" }).fill("占位仓库不得打开 GitHub");
  await page.getByRole("textbox", { name: "建议修改" }).fill("保留所有输入");
  await page.getByRole("textbox", { name: "来源链接" }).fill("https://example.com/evidence");
  await page.getByRole("button", { name: "提交草稿" }).click();

  await expect(page.getByRole("status")).toContainText("草稿已复制，尚未发送");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "占位仓库不得打开 GitHub",
  );
  expect(popups).toEqual([]);
  await expect(page.getByRole("link", { name: "打开预填 GitHub Issue" })).toHaveCount(0);
  await expect(page.getByRole("textbox", { name: "问题或内容说明" })).toHaveValue(
    "占位仓库不得打开 GitHub",
  );
  await expect(page.getByRole("textbox", { name: "建议修改" })).toHaveValue("保留所有输入");
  await expect(page.getByRole("textbox", { name: "来源链接" })).toHaveValue(
    "https://example.com/evidence",
  );
});
