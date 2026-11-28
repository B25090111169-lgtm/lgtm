import { describe, expect, it } from "vitest";
import { buildIssueMarkdown, buildIssueUrl } from "@/lib/github";

const input = {
  type: "correction" as const,
  entry: "nigeria-soncap-building-materials",
  description: "日期需复核",
  suggestion: "请核对新公告",
  sourceUrl: "https://example.com/notice",
  contact: "",
};

describe("GitHub issue draft", () => {
  it("creates a structured markdown draft", () => {
    const body = buildIssueMarkdown(input);
    expect(body).toContain("nigeria-soncap-building-materials");
    expect(body).toContain("日期需复核");
    expect(body).toContain("https://example.com/notice");
  });

  it("uses GitHub new issue with encoded title and body", () => {
    const url = new URL(buildIssueUrl("example-org/example-repo", input));
    expect(url.origin + url.pathname).toBe(
      "https://github.com/example-org/example-repo/issues/new",
    );
    expect(url.searchParams.get("body")).toContain("日期需复核");
    expect(url.searchParams.get("title")).toContain("纠错");
  });

  it("rejects invalid repository names", () => {
    expect(() => buildIssueUrl("https://github.com/not-valid", input)).toThrow(
      "Invalid GitHub repository",
    );
  });
});
