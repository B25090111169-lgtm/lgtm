import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
function argument(name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
}

const hostname = argument("--hostname", "127.0.0.1");
const port = Number(argument("--port", process.env.PORT ?? "7100"));
const root = path.resolve("out");
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
};

async function fileIfPresent(filePath) {
  const resolved = path.resolve(filePath);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) return null;
  try {
    const details = await stat(resolved);
    return details.isFile() ? resolved : null;
  } catch {
    return null;
  }
}

async function resolveRequest(pathname) {
  const decoded = decodeURIComponent(pathname);
  if (decoded.includes("\0")) return null;
  const relative = decoded.replace(/^\/+/, "");
  const direct = await fileIfPresent(path.join(root, relative));
  if (direct) return direct;
  if (decoded.endsWith("/")) return fileIfPresent(path.join(root, relative, "index.html"));
  return fileIfPresent(path.join(root, `${relative}.html`));
}

const server = createServer(async (request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = new URL(request.url ?? "/", "http://localhost").pathname;
  } catch {
    pathname = "/";
  }

  let filePath;
  try {
    filePath = await resolveRequest(pathname);
  } catch {
    filePath = null;
  }
  const status = filePath ? 200 : 404;
  filePath ??= path.join(root, "404.html");

  try {
    const body = await readFile(filePath);
    response.writeHead(status, {
      "Content-Type": contentTypes[path.extname(filePath)] ?? "application/octet-stream",
      "Content-Length": body.byteLength,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch {
    response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Static export is incomplete. Run npm run build first.");
  }
});

server.listen(port, hostname, () => {
  console.log(`Static export available at http://${hostname}:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
