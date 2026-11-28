import { expect, test } from "@playwright/test";

test("built entries render long-form scope details and source limitations", async ({ page }) => {
  await page.goto("/e/uganda-pvoc-building-materials/");
  const ugandaScope = page.locator("[data-entry-section='scope']");
  await expect(ugandaScope).toContainText("CoC 之后仍有进口检验环节");
  await expect(ugandaScope).toContainText("post-deployment period");
  await expect(ugandaScope).toContainText("有效 CoC 和 CRW");
  await expect(ugandaScope).toContainText("来源核验限制");
  await expect(ugandaScope).toContainText("UNBS");
  await expect(ugandaScope).toContainText("官方域名搜索索引提取");
  await expect(ugandaScope).toContainText("采取实际进口或认证行动前");
  expect(
    await page.locator("[data-entry-section]").evaluateAll((sections) =>
      sections.map((section) => section.getAttribute("data-entry-section")),
    ),
  ).toEqual(["summary", "scope", "steps", "cost-duration", "sources", "pitfalls", "related"]);

  await page.goto("/e/kenya-pvoc-building-materials/");
  const kenyaScope = page.locator("[data-entry-section='scope']");
  await expect(kenyaScope).toContainText("先判断来源地与产品");
  await expect(kenyaScope).toContainText("country of supply");
  await expect(kenyaScope).toContainText("不适用 PVoC 的来源国家");
  await expect(kenyaScope).toContainText("特别豁免");
  await expect(kenyaScope).toContainText("来源核验限制");
  await expect(kenyaScope).toContainText("KEBS");
  await expect(kenyaScope).toContainText("KRA");
  await expect(kenyaScope).toContainText("采取实际进口或认证行动前");

  await page.goto("/e/tanzania-pvoc-building-materials/");
  const tanzaniaScope = page.locator("[data-entry-section='scope']");
  await expect(tanzaniaScope).toContainText("来源核验限制");
  await expect(tanzaniaScope).toContainText("TBS Handbook 2026");
  await expect(tanzaniaScope).toContainText("官方 PVoC HTML 页面");
  await expect(tanzaniaScope).toContainText("采取实际进口或认证行动前");
});
