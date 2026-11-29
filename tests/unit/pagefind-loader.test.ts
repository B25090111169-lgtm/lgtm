import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Pagefind loader", () => {
  it("loads the real index below the Pages base path", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { pagefindLoaderSource } = await import("@/lib/pagefind-loader");
    const source = pagefindLoaderSource();

    expect(source).toContain('from "/lgtm/pagefind/pagefind.js"');
    expect(source).toContain("window.pagefind = { destroy, search }");
  });

  it("loads the same index from the root during local development", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    vi.resetModules();
    const { pagefindLoaderSource } = await import("@/lib/pagefind-loader");

    expect(pagefindLoaderSource()).toContain('from "/pagefind/pagefind.js"');
  });
});
