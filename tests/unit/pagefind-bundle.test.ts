import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { describe, expect, it } from "vitest";

const execFileAsync = promisify(execFile);

describe("Pagefind production bundle", () => {
  it("embeds the complete Pages module URL in the client JavaScript", async () => {
    const projectRoot = process.cwd();
    const sandbox = await mkdtemp(path.join(projectRoot, ".pagefind-bundle-test-"));

    try {
      await mkdir(path.join(sandbox, "app"), { recursive: true });
      await mkdir(path.join(sandbox, "src/lib"), { recursive: true });
      await Promise.all([
        copyFile(
          path.join(projectRoot, "src/lib/base-path.ts"),
          path.join(sandbox, "src/lib/base-path.ts"),
        ),
        copyFile(
          path.join(projectRoot, "src/lib/pagefind-loader.ts"),
          path.join(sandbox, "src/lib/pagefind-loader.ts"),
        ),
        symlink(path.join(projectRoot, "node_modules"), path.join(sandbox, "node_modules"), "dir"),
        writeFile(
          path.join(sandbox, "package.json"),
          JSON.stringify({ private: true, type: "module" }),
        ),
        writeFile(
          path.join(sandbox, "next.config.mjs"),
          'export default { output: "export", basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined };\n',
        ),
        writeFile(
          path.join(sandbox, "app/layout.tsx"),
          'export default function Layout({ children }: { children: React.ReactNode }) { return <html><body>{children}</body></html>; }',
        ),
        writeFile(
          path.join(sandbox, "app/page.tsx"),
          'import { SearchLoader } from "../search-loader"; export default function Page() { return <SearchLoader />; }',
        ),
        writeFile(
          path.join(sandbox, "search-loader.tsx"),
          `"use client";
import { pagefindLoaderSource } from "./src/lib/pagefind-loader";
export function SearchLoader() {
  return <button type="button" onClick={() => {
    const script = document.createElement("script");
    script.textContent = pagefindLoaderSource();
    document.head.append(script);
  }}>Load search</button>;
}
`,
        ),
      ]);

      const nextBin = fileURLToPath(
        new URL("../../node_modules/next/dist/bin/next", import.meta.url),
      );
      await execFileAsync(process.execPath, [nextBin, "build"], {
        cwd: sandbox,
        env: { ...process.env, NEXT_PUBLIC_BASE_PATH: "/lgtm" },
        timeout: 30_000,
      });

      const outputRoot = path.join(sandbox, "out/_next");
      const files = await readdir(outputRoot, { recursive: true });
      const chunks = await Promise.all(
        files
          .map((file) => String(file))
          .filter((file) => file.endsWith(".js"))
          .map((file) => readFile(path.join(outputRoot, file), "utf8")),
      );

      expect(chunks.some((source) => source.includes("/lgtm/pagefind/pagefind.js"))).toBe(true);
    } finally {
      await rm(sandbox, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 45_000);
});
