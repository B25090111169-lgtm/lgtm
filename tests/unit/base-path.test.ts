import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("GitHub Pages base path", () => {
  it("prefixes native routes and assets for the project site", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { basePath, withBasePath } = await import("@/lib/base-path");

    expect(basePath).toBe("/lgtm");
    expect(withBasePath("/search/")).toBe("/lgtm/search/");
    expect(withBasePath("/pagefind/pagefind.js")).toBe("/lgtm/pagefind/pagefind.js");
  });

  it("keeps local development at the domain root", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    vi.resetModules();
    const { basePath, withBasePath } = await import("@/lib/base-path");

    expect(basePath).toBe("");
    expect(withBasePath("/search/")).toBe("/search/");
  });
});
