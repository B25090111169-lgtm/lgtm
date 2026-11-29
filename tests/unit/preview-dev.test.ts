import { spawn } from "node:child_process";
import { once } from "node:events";
import { copyFile, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { describe, expect, it } from "vitest";

async function availablePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No test port available");
  const closed = once(server, "close");
  server.close();
  await closed;
  return address.port;
}

describe("preview development server", () => {
  it("accepts generic --host and --port arguments and serves the homepage", async () => {
    const projectRoot = process.cwd();
    const sandbox = await mkdtemp(path.join(projectRoot, ".preview-dev-test-"));
    await mkdir(path.join(sandbox, "scripts"), { recursive: true });
    await mkdir(path.join(sandbox, "app"), { recursive: true });
    await mkdir(path.join(sandbox, "src/lib"), { recursive: true });
    await Promise.all([
      copyFile(path.join(projectRoot, "scripts/dev.mjs"), path.join(sandbox, "scripts/dev.mjs")),
      copyFile(path.join(projectRoot, "src/lib/base-path.ts"), path.join(sandbox, "src/lib/base-path.ts")),
      symlink(path.join(projectRoot, "node_modules"), path.join(sandbox, "node_modules"), "dir"),
      writeFile(
        path.join(sandbox, "package.json"),
        JSON.stringify({ private: true, type: "module", scripts: { dev: "node scripts/dev.mjs" } }),
      ),
      writeFile(
        path.join(sandbox, "app/layout.tsx"),
        'export default function Layout({ children }: { children: React.ReactNode }) { return <html><body>{children}</body></html>; }',
      ),
      writeFile(path.join(sandbox, "app/page.tsx"), 'export default function Page() { return "preview-ok"; }'),
    ]);

    const port = await availablePort();
    const child = spawn(
      "npm",
      ["run", "dev", "--", "--host", "127.0.0.1", "--port", String(port)],
      { cwd: sandbox, detached: true, stdio: ["ignore", "pipe", "pipe"] },
    );
    let output = "";
    let exited = false;
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    const exit = new Promise<number | null>((resolve) => {
      child.once("exit", (code) => {
        exited = true;
        resolve(code);
      });
    });

    try {
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error(`Server did not become ready.\n${output}`));
        }, 10_000);
        child.stdout.on("data", () => {
          if (output.includes("Ready in")) {
            clearTimeout(timeout);
            resolve();
          }
        });
        child.once("exit", (code) => {
          clearTimeout(timeout);
          reject(new Error(`Server exited with code ${code}.\n${output}`));
        });
      });

      let body = "";
      await expect
        .poll(
          async () => {
            try {
              const response = await fetch(`http://127.0.0.1:${port}/`);
              body = await response.text();
              return response.status;
            } catch {
              return 0;
            }
          },
          { interval: 100, timeout: 10_000 },
        )
        .toBe(200);
      expect(body).toContain("preview-ok");
    } finally {
      if (!exited && child.pid) process.kill(-child.pid, "SIGTERM");
      await exit;
      await rm(sandbox, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }, 25_000);
});
