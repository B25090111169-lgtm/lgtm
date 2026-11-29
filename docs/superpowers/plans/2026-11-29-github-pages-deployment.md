# GitHub Pages 自动部署 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `B25090111169-lgtm/lgtm` 的 `main` 分支通过 GitHub Actions 自动发布到 `https://b25090111169-lgtm.github.io/lgtm/`，并验证子路径下的页面、资源、跳转和搜索。

**Architecture:** 保持 Next.js 静态导出和现有本地开发启动方式，在构建时从 `NEXT_PUBLIC_BASE_PATH` 设置 `basePath`。`next/link` 与 `next/router` 继续使用原始路由；原生搜索表单和 Pagefind 动态模块地址通过共用辅助方法添加前缀。Actions 将测试、静态构建和 Pages 部署拆成最小权限的两个 job，直接发布 `out/`，不提交构建产物。

**Tech Stack:** Node.js 22、Next.js 16.4.6、React、TypeScript、Pagefind、Vitest、Playwright、GitHub Actions、GitHub Pages、GitHub CLI 2.101.0。

## Global Constraints

- 公开地址固定为 `https://b25090111169-lgtm.github.io/lgtm/`；Pages 构建只传入 `NEXT_PUBLIC_BASE_PATH=/lgtm`。
- 每次推送 `main` 和手动 `workflow_dispatch` 触发部署；Node.js 版本固定为 22。
- Actions 构建必须依次通过 `npm ci`、`npm test`、`npm run lint`、`npm run typecheck`、`npm run build`，任一步失败都不得部署。
- 构建环境固定为 `NEXT_PUBLIC_BASE_PATH=/lgtm` 和 `NEXT_PUBLIC_GITHUB_REPOSITORY=B25090111169-lgtm/lgtm`。
- 不给 `next/link` 或 `next/router` 手工添加 `/lgtm`；不得生成 `/lgtm/lgtm/`。
- 本地开发继续使用站点根路径；保留 `scripts/dev.mjs` 将预览器 `--host` 转换为 Next.js `--hostname` 的行为。
- 构建产物 `out/`、`.next/` 和 `public/pagefind/` 继续由 `.gitignore` 排除，不创建 `gh-pages` 分支，不提交到 `main/docs/`。
- 本次不包含自定义域名、后端服务或自动创建 GitHub Issue。
- 公开验收未通过、Actions 未成功或权限受阻时，不得宣称发布完成。

## File Structure

- `src/lib/base-path.ts`：读取构建时前缀，并为原生绝对路径提供统一拼接方法。
- `next.config.ts`：将同一前缀交给 Next.js，在构建时处理框架链接和静态资源。
- `src/lib/pagefind-loader.ts`：生成使用同一前缀的 Pagefind 浏览器加载脚本。
- `src/components/search-box.tsx`：让原生 GET 表单进入带前缀的搜索路由。
- `src/components/search-results.tsx`：复用 Pagefind 加载脚本，不改变搜索状态和重试逻辑。
- `public/.nojekyll`：禁止 Pages 的 Jekyll 处理忽略 `_next/`。
- `.github/workflows/deploy-pages.yml`：安装、质量门禁、静态构建、产物上传和 Pages 部署。
- `README.md`：记录公开地址、自动触发方式和本地 Pages 构建命令。
- `tests/unit/base-path.test.ts`、`tests/unit/next-config.test.ts`：前缀及 Next.js 配置回归测试。
- `tests/unit/components.test.ts`、`tests/unit/pagefind-loader.test.ts`：原生表单和 Pagefind 地址回归测试。

---

### Task 1: 构建时 basePath 与 Next.js 配置

**Files:**
- Create: `src/lib/base-path.ts`, `tests/unit/base-path.test.ts`
- Modify: `next.config.ts`, `tests/unit/next-config.test.ts`
- Track: `docs/superpowers/plans/2026-11-29-github-pages-deployment.md`

**Interfaces:**
- Produces: `basePath: string`，值为 `process.env.NEXT_PUBLIC_BASE_PATH ?? ""`。
- Produces: `withBasePath(path: \`/${string}\`, prefix = basePath): string`，返回 `${prefix}${path}`。
- Produces: `nextConfig.basePath`，未设置环境变量时为 `undefined`，Pages 构建时为 `/lgtm`。

- [ ] **Step 1: 写入前缀辅助方法的失败测试**

创建 `tests/unit/base-path.test.ts`：

```ts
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
```

- [ ] **Step 2: 写入 Next.js 配置的失败测试**

将 `tests/unit/next-config.test.ts` 完整替换为：

```ts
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
```

- [ ] **Step 3: 运行测试并确认当前实现失败**

Run:

```bash
npx vitest run tests/unit/base-path.test.ts tests/unit/next-config.test.ts
```

Expected: FAIL；`@/lib/base-path` 无法解析，且当前 `nextConfig.basePath` 不是 `/lgtm`。

- [ ] **Step 4: 实现共用前缀方法**

创建 `src/lib/base-path.ts`：

```ts
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBasePath(path: `/${string}`, prefix = basePath): string {
  return `${prefix}${path}`;
}
```

- [ ] **Step 5: 将前缀接入 Next.js**

将 `next.config.ts` 完整替换为：

```ts
import type { NextConfig } from "next";
import { basePath } from "./src/lib/base-path";

const nextConfig: NextConfig = {
  output: process.env.NODE_ENV === "production" ? "export" : undefined,
  basePath: basePath || undefined,
  allowedDevOrigins: ["127.0.0.1"],
  images: { unoptimized: true },
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

- [ ] **Step 6: 运行测试并确认通过**

Run:

```bash
npx vitest run tests/unit/base-path.test.ts tests/unit/next-config.test.ts
```

Expected: 两个测试文件全部 PASS；根路径和 `/lgtm` 两种构建模式均符合断言。

- [ ] **Step 7: 提交路径基础设施和实施计划**

```bash
git add docs/superpowers/plans/2026-11-29-github-pages-deployment.md src/lib/base-path.ts next.config.ts tests/unit/base-path.test.ts tests/unit/next-config.test.ts
git commit -m "feat: support GitHub Pages base path"
```

Expected: 创建一个提交，不包含 `out/`、`.next/` 或其他生成文件。

---

### Task 2: 原生搜索表单与 Pagefind 子路径兼容

**Files:**
- Create: `src/lib/pagefind-loader.ts`, `tests/unit/pagefind-loader.test.ts`
- Modify: `src/components/search-box.tsx`, `src/components/search-results.tsx`, `tests/unit/components.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `withBasePath(path: \`/${string}\`): string` 和构建时 `basePath`。
- Produces: `pagefindLoaderSource(): string`，返回加载 `${withBasePath("/pagefind/pagefind.js")}` 并初始化 `window.pagefind` 的脚本字符串。
- Preserves: `SearchBox({ initialQuery?: string })`、`SearchResults({ entries })` 以及现有搜索、筛选、错误重试行为。

- [ ] **Step 1: 写入原生搜索表单的失败测试**

在 `tests/unit/components.test.ts` 的 `afterEach` 中补充环境清理，并在 `describe("SearchBox")` 中新增测试。修改后的相关片段为：

```ts
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("SearchBox", () => {
  it("submits a named query to the search route and disables empty submission", () => {
    const html = render(SearchBox);
    expect(html).toContain('action="/search/"');
    expect(html).toContain('method="get"');
    expect(html).toContain('type="search"');
    expect(html).toContain('name="q"');
    expect(html).toContain("搜索知识库");
    expect(html).toContain("disabled");
  });

  it("uses the Pages prefix for native form submission", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/lgtm");
    vi.resetModules();
    const { SearchBox: PagesSearchBox } = await import("@/components/search-box");
    const html = render(PagesSearchBox);

    expect(html).toContain('action="/lgtm/search/"');
    expect(html).not.toContain('action="/lgtm/lgtm/search/"');
  });

  it("enables submission for a populated initial query", () => {
    const html = render(SearchBox, { initialQuery: "清关" });
    expect(html).toContain('value="清关"');
    expect(html).not.toContain("disabled");
  });
});
```

- [ ] **Step 2: 写入 Pagefind 加载地址的失败测试**

创建 `tests/unit/pagefind-loader.test.ts`：

```ts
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
```

- [ ] **Step 3: 运行测试并确认当前实现失败**

Run:

```bash
npx vitest run tests/unit/components.test.ts tests/unit/pagefind-loader.test.ts
```

Expected: FAIL；原生表单仍为 `action="/search/"`，且 `@/lib/pagefind-loader` 尚不存在。

- [ ] **Step 4: 生成带统一前缀的 Pagefind 加载脚本**

创建 `src/lib/pagefind-loader.ts`：

```ts
import { withBasePath } from "./base-path";

export function pagefindLoaderSource(): string {
  return `
      import { destroy, search } from "${withBasePath("/pagefind/pagefind.js")}";
      window.pagefind = { destroy, search };
      document.querySelector("script[data-pagefind-loader]")?.dispatchEvent(new Event("pagefindload"));
    `;
}
```

- [ ] **Step 5: 修复原生搜索表单**

在 `src/components/search-box.tsx` 的 React import 后加入：

```ts
import { withBasePath } from "@/lib/base-path";
```

将表单行替换为：

```tsx
<form className="search-box" action={withBasePath("/search/")} method="get" role="search">
```

其余组件代码保持不变。

- [ ] **Step 6: 复用 Pagefind 加载脚本**

在 `src/components/search-results.tsx` 的其他 `@/lib` import 后加入：

```ts
import { pagefindLoaderSource } from "@/lib/pagefind-loader";
```

将 `script.textContent` 的整段模板字符串替换为：

```ts
script.textContent = pagefindLoaderSource();
```

保留 `pagefindLoad` 缓存、事件监听、失败清理和重试逻辑不变。

- [ ] **Step 7: 运行相关测试与静态检查**

Run:

```bash
npx vitest run tests/unit/components.test.ts tests/unit/pagefind-loader.test.ts tests/unit/base-path.test.ts tests/unit/next-config.test.ts && npm run typecheck && npm run lint
```

Expected: 相关测试全部 PASS，TypeScript 和 ESLint 无错误。

- [ ] **Step 8: 提交搜索路径修复**

```bash
git add src/lib/pagefind-loader.ts src/components/search-box.tsx src/components/search-results.tsx tests/unit/components.test.ts tests/unit/pagefind-loader.test.ts
git commit -m "fix: prefix native search paths for Pages"
```

Expected: 创建一个只包含搜索路径实现和对应测试的提交。

---

### Task 3: Actions 工作流、Pages 文件与完整本地构建验收

**Files:**
- Create: `.github/workflows/deploy-pages.yml`, `public/.nojekyll`
- Modify: `README.md`
- Verify: `scripts/dev.mjs`, `tests/unit/preview-dev.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `NEXT_PUBLIC_BASE_PATH` 构建接口和 Task 2 的原生搜索路径。
- Produces: `main` 推送及手动触发的 `Deploy GitHub Pages` 工作流；上传目录固定为 `./out`。
- Produces: 部署 job 的 `${{ steps.deployment.outputs.page_url }}` 环境 URL。

- [ ] **Step 1: 创建 GitHub Actions 工作流**

创建 `.github/workflows/deploy-pages.yml`：

```yaml
name: Deploy GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Check out repository
        uses: actions/checkout@v7.0.1
      - name: Set up Node.js
        uses: actions/setup-node@v7.1.0
        with:
          node-version: 22
          cache: npm
      - name: Install dependencies
        run: npm ci
      - name: Run unit tests
        run: npm test
      - name: Run ESLint
        run: npm run lint
      - name: Run TypeScript check
        run: npm run typecheck
      - name: Configure GitHub Pages
        uses: actions/configure-pages@v6.0.0
      - name: Build static site and search index
        run: npm run build
        env:
          NEXT_PUBLIC_BASE_PATH: /lgtm
          NEXT_PUBLIC_GITHUB_REPOSITORY: B25090111169-lgtm/lgtm
      - name: Upload Pages artifact
        uses: actions/upload-pages-artifact@v5.0.0
        with:
          path: ./out

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    permissions:
      contents: read
      pages: write
      id-token: write
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v5.0.1
```

- [ ] **Step 2: 禁止 Jekyll 处理静态产物**

创建空文件 `public/.nojekyll`：

```bash
touch public/.nojekyll
```

Expected: 文件存在且大小为 0；下一次构建会将它复制到 `out/.nojekyll`。

- [ ] **Step 3: 记录部署和本地复现命令**

在 `README.md` 的“静态导出与 404 验证”一节后新增：

````markdown
## GitHub Pages 自动部署

公开地址为 `https://b25090111169-lgtm.github.io/lgtm/`。推送 `main` 会触发 `.github/workflows/deploy-pages.yml`；也可在 GitHub Actions 中手动运行 `Deploy GitHub Pages`。工作流依次运行测试、ESLint、TypeScript 检查、Next.js 静态导出和 Pagefind 索引，再发布完整 `out/`。

本地复现 Pages 构建：

```bash
NEXT_PUBLIC_BASE_PATH=/lgtm \
NEXT_PUBLIC_GITHUB_REPOSITORY=B25090111169-lgtm/lgtm \
npm run build
```

本地开发不设置 `NEXT_PUBLIC_BASE_PATH`，仍从 `/` 访问。不要给 `next/link` 或 `next/router` 重复添加 `/lgtm`。
````

- [ ] **Step 4: 运行全部质量门禁和本地启动回归**

Run:

```bash
npm test && npm run lint && npm run typecheck && git diff --check
```

Expected: 全部单元测试 PASS，包括 `tests/unit/preview-dev.test.ts` 对 `npm run dev -- --host 127.0.0.1 --port <动态端口>` 的真实启动验证；ESLint、TypeScript 和空白检查无错误，测试启动的进程已退出。

- [ ] **Step 5: 构建真实的 /lgtm 静态产物**

Run:

```bash
NEXT_PUBLIC_BASE_PATH=/lgtm \
NEXT_PUBLIC_GITHUB_REPOSITORY=B25090111169-lgtm/lgtm \
npm run build
```

Expected: Next.js 静态导出成功，Pagefind 索引生成成功；上传根目录仍为 `out/`，不预设 `out/lgtm/index.html`。

- [ ] **Step 6: 检查 HTML、资源、404、索引和加载脚本**

Run:

```bash
node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const home = readFileSync("out/index.html", "utf8");
assert.match(home, /<title>非洲建材出海决策知识库<\/title>/);
assert.match(home, /\/lgtm\/_next\//);
assert.match(home, /action="\/lgtm\/search\/"/);
assert.match(home, /href="\/lgtm\/e\/[^\"]+"/);
assert.doesNotMatch(home, /\/lgtm\/lgtm\//);

for (const required of ["out/404.html", "out/.nojekyll", "out/pagefind/pagefind.js"]) {
  assert.ok(existsSync(required), `${required} is missing`);
}

const chunks = readdirSync("out/_next", { recursive: true })
  .map((file) => String(file))
  .filter((file) => file.endsWith(".js"))
  .map((file) => readFileSync(path.join("out/_next", file), "utf8"));
assert.ok(
  chunks.some((source) => source.includes("/lgtm/pagefind/pagefind.js")),
  "Pagefind module URL is missing from the client bundle",
);
console.log("Pages artifact OK: prefixed links/assets/search, 404, .nojekyll, Pagefind");
NODE
```

Expected: 输出 `Pages artifact OK: prefixed links/assets/search, 404, .nojekyll, Pagefind`，任何断言失败都先修复并重新运行 Step 4–6。

- [ ] **Step 7: 确认生成物未进入版本控制并提交**

Run:

```bash
git status --short
git add .github/workflows/deploy-pages.yml public/.nojekyll README.md
git commit -m "ci: deploy static site to GitHub Pages"
```

Expected: 提交只包含工作流、`.nojekyll` 和 README；`out/`、`.next/`、`public/pagefind/` 不出现在暂存列表中。

---

### Task 4: 启用 Pages、推送 main 并等待 Actions 成功

**Files:**
- Verify: `.github/workflows/deploy-pages.yml`
- Remote: `B25090111169-lgtm/lgtm` 的 Pages 设置和 Actions 运行记录

**Interfaces:**
- Consumes: Task 3 已提交并通过本地构建的工作流。
- Produces: `build_type=workflow` 的仓库 Pages 配置和一次 `conclusion=success` 的部署运行。

- [ ] **Step 1: 补齐推送工作流所需的 GitHub 权限**

Run:

```bash
/Users/leo/.local/bin/gh auth refresh --hostname github.com --scopes workflow --clipboard
```

Expected: 按终端提示在浏览器完成一次 GitHub 授权，一次性代码已复制到剪贴板。授权后运行：

```bash
/Users/leo/.local/bin/gh auth status
```

Expected: 当前账户为 `B25090111169-lgtm`，token scopes 同时包含 `repo` 和 `workflow`；未完成授权不得继续宣称推送成功。

- [ ] **Step 2: 将仓库 Pages 构建类型设为 GitHub Actions**

Run:

```bash
/Users/leo/.local/bin/gh api -X POST repos/B25090111169-lgtm/lgtm/pages \
  -f build_type=workflow \
  -f 'source[branch]=main' \
  -f 'source[path]=/'
```

Expected: API 创建 Pages 配置并返回仓库 Pages 信息。随后核实：

```bash
/Users/leo/.local/bin/gh api repos/B25090111169-lgtm/lgtm/pages \
  --jq '{build_type: .build_type, html_url: .html_url}'
```

Expected: `build_type` 为 `workflow`，`html_url` 为 `https://b25090111169-lgtm.github.io/lgtm/`。若 POST 返回“已存在”或验证错误，先读取当前设置，仅在确有需要时执行：

```bash
/Users/leo/.local/bin/gh api -X PUT repos/B25090111169-lgtm/lgtm/pages \
  -f build_type=workflow \
  -f 'source[branch]=main' \
  -f 'source[path]=/'
```

不得在未读取错误和当前设置的情况下重复 POST。

- [ ] **Step 3: 推送设计、计划和实现到 main**

Run:

```bash
git push origin HEAD:main
```

Expected: 远端 `main` 包含设计文档、实施计划、路径修复和 Actions 工作流；不把本地分支名当作远端分支名。

- [ ] **Step 4: 找到本次 main 推送触发的工作流**

Run:

```bash
git rev-parse HEAD
/Users/leo/.local/bin/gh run list --workflow deploy-pages.yml --limit 3 \
  --json databaseId,headSha,status,conclusion,url,event
```

Expected: 列表中存在 `headSha` 等于本地 `HEAD`、`event` 为 `push` 的运行；若状态尚未出现，等待 GitHub 创建记录后再查询，不以旧运行代替本次运行。

- [ ] **Step 5: 等待构建和部署完成**

用本地 `HEAD` 精确选择本次推送的运行 ID，并等待它完成：

```bash
HEAD_SHA=$(git rev-parse HEAD)
RUN_ID=$(/Users/leo/.local/bin/gh run list --workflow deploy-pages.yml --limit 10 \
  --json databaseId,headSha,event \
  --jq ".[] | select(.headSha == \"$HEAD_SHA\" and .event == \"push\") | .databaseId")
test -n "$RUN_ID"
/Users/leo/.local/bin/gh run watch "$RUN_ID" --exit-status
```

Expected: `build` 和 `deploy` 两个 job 均成功，运行结论为 `success`。若失败，读取该运行日志：

```bash
/Users/leo/.local/bin/gh run view "$RUN_ID" --log-failed
```

Expected: 根据真实失败步骤修复；需要改代码时回到对应任务先补失败测试，再提交、推送和观察新运行。未成功前停止发布完成声明。

---

### Task 5: 公开浏览器验收与最终核对

**Files:**
- Verify: `https://b25090111169-lgtm.github.io/lgtm/`
- Verify: Actions 运行、公开条目、搜索表单、Pagefind 和未知路径

**Interfaces:**
- Consumes: Task 4 的成功部署。
- Produces: 可复核的 HTTP 状态、浏览器导航、搜索及控制台/请求结果；不生成或提交构建产物。

- [ ] **Step 1: 验证公开 HTTP 状态和关键静态文件**

Run:

```bash
node --input-type=module <<'NODE'
import assert from "node:assert/strict";

const base = "https://b25090111169-lgtm.github.io/lgtm/";
const home = await fetch(base);
assert.equal(home.status, 200);
const html = await home.text();
assert.match(html, /<title>非洲建材出海决策知识库<\/title>/);

const entry = await fetch(`${base}e/nigeria-soncap-building-materials/`);
assert.equal(entry.status, 200);
assert.match(await entry.text(), /尼日利亚建材 SONCAP 合格评定/);

const pagefind = await fetch(`${base}pagefind/pagefind.js`);
assert.equal(pagefind.status, 200);

const missing = await fetch(`${base}__pages-deployment-not-found__`);
assert.equal(missing.status, 404);

console.log(JSON.stringify({
  home: home.status,
  entry: entry.status,
  pagefind: pagefind.status,
  unknownPath: missing.status,
}));
NODE
```

Expected: 输出 `home: 200`、`entry: 200`、`pagefind: 200`、`unknownPath: 404`。

- [ ] **Step 2: 用真实 Chromium 验证导航、表单、搜索和错误日志**

Run:

```bash
node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const base = "https://b25090111169-lgtm.github.io/lgtm/";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];
const errorResponses = [];

page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("requestfailed", (request) => {
  failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`);
});
page.on("response", (response) => {
  if (response.url().startsWith(base) && response.status() >= 400) {
    errorResponses.push(`${response.status()} ${response.url()}`);
  }
});

try {
  await page.goto(base, { waitUntil: "networkidle" });
  assert.equal(await page.title(), "非洲建材出海决策知识库");

  const entryLink = page.locator('a[href^="/lgtm/e/"]').first();
  const entryHref = await entryLink.getAttribute("href");
  assert.ok(entryHref, "No prefixed entry link found");
  await entryLink.click();
  await page.waitForLoadState("networkidle");
  assert.equal(new URL(page.url()).pathname, entryHref);

  await page.goto(base, { waitUntil: "networkidle" });
  const pagefindResponse = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/lgtm/pagefind/pagefind.js" &&
      response.status() === 200,
  );
  await page.getByRole("searchbox").fill("清关");
  await page.getByRole("button", { name: "搜索", exact: true }).click();
  await pagefindResponse;
  await page.locator("[data-search-result]").first().waitFor();
  assert.equal(new URL(page.url()).pathname, "/lgtm/search/");
  assert.match(await page.locator("[data-search-results]").innerText(), /清关|肯尼亚|尼日利亚/);

  assert.deepEqual(consoleErrors, []);
  assert.deepEqual(pageErrors, []);
  assert.deepEqual(failedRequests, []);
  assert.deepEqual(errorResponses, []);
  console.log(JSON.stringify({ title: await page.title(), entryHref, searchPath: new URL(page.url()).pathname, consoleErrors, pageErrors, failedRequests, errorResponses }));
} finally {
  await browser.close();
}
NODE
```

Expected: 至少一个 `next/link` 进入 `/lgtm/e/...`；原生表单进入 `/lgtm/search/`；Pagefind 从 `/lgtm/pagefind/pagefind.js` 返回 200 并显示真实结果；四组错误数组均为空。

- [ ] **Step 3: 核对 Actions、远端提交和工作区清理状态**

Run:

```bash
/Users/leo/.local/bin/gh run list --workflow deploy-pages.yml --limit 1 \
  --json databaseId,headSha,status,conclusion,url
git status --short --branch
git rev-parse HEAD
git rev-parse origin/main
ps -ax -o pid=,command= | awk '/(next dev|serve-static|scripts\/dev\.mjs|playwright)/ && !/awk/ { print }'
```

Expected: 最新运行为 `status=completed`、`conclusion=success`；本地 `HEAD` 与 `origin/main` 一致；工作区没有遗漏的运行代码修改或生成物；没有本任务遗留的 Next.js、静态服务器或 Playwright 进程。只勾选已实际完成的计划步骤。

- [ ] **Step 4: 报告实际交付结果**

仅在 Steps 1–3 全部通过后报告：公开 URL、Actions 成功状态和已验证的首页、条目、搜索、404。若任何一步失败，明确报告失败步骤和未完成项，不输出“已发布完成”。
