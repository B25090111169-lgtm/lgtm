import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("Next.js configuration", () => {
  it("processes Tailwind CSS during the build", () => {
    expect(nextConfig.turbopack?.rules?.["*.css"]).toMatchObject({
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    });
  });

  it("uses the project prefix for a Pages build", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { default: pagesConfig } = await import("../../next.config");

    expect(pagesConfig.basePath).toBe("/lgtm");
  });

  it("does not force local development under /lgtm", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    vi.resetModules();
    const { default: localConfig } = await import("../../next.config");

    expect(localConfig.basePath).toBeUndefined();
  });
});
