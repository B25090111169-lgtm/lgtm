import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("Next.js configuration", () => {
  it("processes Tailwind CSS during the build", () => {
    expect(nextConfig.turbopack?.rules?.["*.css"]).toMatchObject({
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    });
  });
});
