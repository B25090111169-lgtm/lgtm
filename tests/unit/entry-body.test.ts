import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

describe("EntryBody", () => {
  it("renders Markdown and GFM without enabling raw HTML", async () => {
    const modulePath = "@/components/entry-body";
    const { EntryBody } = await import(modulePath);
    const html = renderToStaticMarkup(
      createElement(EntryBody, {
        bodyMd: [
          "## 详细说明",
          "",
          "保留 **重要限定**。",
          "",
          "| 路线 | 对象 |",
          "| --- | --- |",
          "| A | 临时批次 |",
          "",
          "<script>alert('not-safe')</script>",
        ].join("\n"),
      }),
    );

    expect(html).toContain("<strong>重要限定</strong>");
    expect(html).toContain("<table>");
    expect(html).toContain("临时批次");
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
