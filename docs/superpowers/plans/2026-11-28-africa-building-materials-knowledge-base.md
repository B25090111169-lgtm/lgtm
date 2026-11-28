# 非洲建材出海决策知识库 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 交付一个包含 8 类页面、6 条官方来源可核验条目、Pagefind 搜索与 GitHub Issue 提交流程的静态 Next.js 知识库。

**Architecture:** 内容以 JSON 存在仓库，经 Zod 校验后由 Next.js App Router 静态生成。共享领域逻辑放在 `src/lib`，路由只负责组合数据与组件；Pagefind 索引构建后的 `out`，GitHub Issue 只生成用户确认后打开的预填链接。

**Tech Stack:** Node.js 22、Next.js App Router、React、TypeScript、Tailwind CSS、Zod、Pagefind、Vitest、Testing Library、Playwright。

## Global Constraints

- 首版只有 `/`、`/c/[slug]`、`/e/[slug]`、`/country/[code]`、`/p/[slug]`、`/providers`、`/search`、`/about`、`/sources`、`/changelog`、`/submit` 所代表的 8 类页面。
- 不做登录、评论、收藏、问答、后台、付费、Supabase、Meilisearch 或 RAG。
- 只有 Category、Entry、Source、Path、Provider、ChangeLog 六类内容实体；官方来源没有的数字或字段填 `null`，不得推测。
- 6 条公开条目必须有真实官方来源、原文引用和最后核验日期；核心结论无法被一手来源支撑时不得发布。
- 条目页内容顺序固定为：标题与标签 → 核验信息 → 一句话结论 → 适用范围 → 流程 → 费用周期 → 官方来源 → 常见坑 → 关联条目 → 纠错。
- `last_verified + review_cycle_days` 到期后显示“待复核”；`expired` 显示“已失效”；`draft` 不公开且不进入索引。
- 中文界面、移动端优先、键盘可操作、所有控件有真实行为，不使用无依据的官方背书。
- GitHub Issue 由 `NEXT_PUBLIC_GITHUB_REPOSITORY=owner/repo` 配置；未配置时仅复制草稿并明确“尚未发送”。
- 不自动执行 `git commit`、`git push` 或创建工作树；只有 leo 另行明确要求时才执行 Git 写操作。
- 最终运行 `npm run dev -- --hostname 0.0.0.0 --port 7100` 验证后必须停止服务器；交付项目根目录和 `http://localhost:7100/` 预览链接。

## File Structure

- `package.json`、`next.config.ts`、`tsconfig.json`、`src/app/globals.css`：静态导出、脚本、路径别名和全局样式。
- `src/lib/types.ts`：六类实体与公开 DTO。
- `src/lib/schemas.ts`：JSON 的 Zod 运行时约束。
- `src/lib/content.ts`：仅服务端使用的内容读取、公开过滤和关联查询。
- `src/lib/review.ts`、`src/lib/filter.ts`、`src/lib/github.ts`：纯领域函数，独立单测。
- `content/categories.json`、`content/entries/*.json`、`content/paths.json`、`content/providers.json`、`content/changelogs.json`：真实内容与运营记录。
- `scripts/validate-content.ts`：可在 CI 和本地单独执行的内容校验。
- `src/components/`：搜索框、条目卡、复核状态、筛选器、来源列表、服务商比对、提交表单等单一职责组件。
- `src/app/**/page.tsx`：8 类路由和 `not-found.tsx`。
- `tests/unit/*.test.ts`、`tests/e2e/*.spec.ts`：领域、内容和关键浏览器流程。
- `.env.example`、`README.md`：仓库变量、内容更新、索引与启动命令。

---

### Task 1: 静态应用骨架与可执行质量门禁

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `.nvmrc`, `.gitignore`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `vitest.config.ts`, `tests/unit/smoke.test.ts`

**Interfaces:**
- Produces: `npm run dev`、`npm run build`、`npm run test`、`npm run typecheck`、`npm run lint`；后续任务使用 `@/*` 指向 `src/*`。

- [ ] **Step 1: 创建应用并安装边界明确的依赖**

Run:
```bash
npx create-next-app@latest ./scaffold --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --disable-git --yes
rsync -a ./scaffold/ ./
rm -rf ./scaffold
npm install zod
npm install -D pagefind vitest @vitejs/plugin-react tsx @playwright/test
npx playwright install chromium
```
Expected: 生成 App Router 项目，`package.json` 含 Next.js、React、Tailwind，新增依赖安装成功。

- [ ] **Step 2: 写入静态导出与测试配置**

`next.config.ts`：
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
```

`.nvmrc`：
```text
22
```

`vitest.config.ts`：
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "node", include: ["tests/unit/**/*.test.ts"] },
});
```

`tests/unit/smoke.test.ts`：
```ts
import { describe, expect, it } from "vitest";

describe("project", () => {
  it("runs the unit test suite", () => {
    expect(true).toBe(true);
  });
});
```

- [ ] **Step 3: 固化脚本**

将 `package.json` 的 scripts 更新为：
```json
{
  "dev": "next dev",
  "build": "next build && pagefind --site out",
  "index:dev": "next build && pagefind --site out --output-path public/pagefind",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "validate:content": "tsx scripts/validate-content.ts",
  "test:e2e": "playwright test"
}
```

- [ ] **Step 4: 运行首轮质量门禁**

Run:
```bash
npm run test && npm run typecheck && npm run lint && npm run build
```
Expected: 单测 PASS，TypeScript 和 ESLint 无错误，Next.js 生成 `out`，Pagefind 生成 `out/pagefind`。

---

### Task 2: 六类数据模型、运行时校验与内容读取

**Files:**
- Create: `src/lib/types.ts`, `src/lib/schemas.ts`, `src/lib/content.ts`, `scripts/validate-content.ts`, `tests/unit/review.test.ts`, `tests/unit/content.test.ts`, `src/lib/review.ts`
- Create: `content/categories.json`, `content/paths.json`, `content/providers.json`, `content/changelogs.json`, `content/entries/.gitkeep`

**Interfaces:**
- Produces: `Entry`、`Source`、`Category`、`Path`、`Provider`、`ChangeLog`；`getPublishedEntries()`、`getEntry(slug)`、`getCategories()`、`getPaths()`、`getProviders()`、`getChangeLogs()`。
- Produces: `getReviewState(entry, today): "current" | "due" | "expired" | "draft"`，输入日期统一为 `YYYY-MM-DD`。

- [ ] **Step 1: 先写复核状态的失败测试**

`tests/unit/review.test.ts`：
```ts
import { describe, expect, it } from "vitest";
import { getReviewState } from "@/lib/review";
import type { Entry } from "@/lib/types";

const base = { lastVerified: "2026-01-01", reviewCycleDays: 90 } as Entry;

describe("getReviewState", () => {
  it("keeps a published entry current before its review date", () => {
    expect(getReviewState({ ...base, status: "published" }, "2026-03-31")).toBe("current");
  });
  it("marks a published entry due on its review date", () => {
    expect(getReviewState({ ...base, status: "published" }, "2026-04-01")).toBe("due");
  });
  it("keeps expired and draft states explicit", () => {
    expect(getReviewState({ ...base, status: "expired" }, "2026-01-02")).toBe("expired");
    expect(getReviewState({ ...base, status: "draft" }, "2026-01-02")).toBe("draft");
  });
});
```

Run: `npm run test -- tests/unit/review.test.ts`
Expected: FAIL，因为 `src/lib/review.ts` 尚不存在。

- [ ] **Step 2: 定义类型与最小复核实现**

`src/lib/types.ts` 定义并使用以下精确结构；JSON 字段用 camelCase，写入时由附件 snake_case 统一映射为以下名称：
```ts
export type EntryStatus = "draft" | "published" | "expired";

export interface Source {
  entryId: string;
  publisher: string;
  title: string;
  url: string;
  publishedAt: string | null;
  quote: string;
}

export interface EntryStep { order: number; title: string; detail: string }
export interface Entry {
  slug: string;
  title: string;
  categoryId: string;
  countries: string[];
  industries: string[];
  audience: string[];
  summary: string;
  bodyMd: string;
  scope: string;
  steps: EntryStep[];
  cost: string | null;
  duration: string | null;
  pitfalls: string[];
  effectiveFrom: string | null;
  lastVerified: string;
  reviewCycleDays: number;
  status: EntryStatus;
  sources: Source[];
  relatedIds: string[];
}
export interface Category { id: string; slug: string; name: string; parentId: string | null; order: number }
export interface Path { slug: string; title: string; summary: string; steps: { order: number; entryId: string; note: string }[] }
export interface Provider { id: string; name: string; type: string; countries: string[]; services: string[]; pricingModel: string; website: string; verifiedAt: string; isSponsor: boolean }
export interface ChangeLog { date: string; entryId: string; changeType: "created" | "updated" | "verified" | "expired"; before: string | null; after: string; editor: string }
```

`src/lib/review.ts`：
```ts
import type { Entry } from "./types";

const DAY = 86_400_000;
function utcDay(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Invalid date: ${value}`);
  return Date.parse(`${value}T00:00:00.000Z`) / DAY;
}
function addDays(value: string, days: number): number {
  return utcDay(value) + days;
}
export function getReviewState(entry: Entry, today: string): "current" | "due" | "expired" | "draft" {
  if (entry.status === "draft") return "draft";
  if (entry.status === "expired") return "expired";
  return utcDay(today) >= addDays(entry.lastVerified, entry.reviewCycleDays) ? "due" : "current";
}
```

Run: `npm run test -- tests/unit/review.test.ts`
Expected: 4 个断言全部 PASS。

- [ ] **Step 3: 用 Zod 实现完整字段和关联校验**

`src/lib/schemas.ts` 必须为每个接口提供对应 schema；关键约束写为：
```ts
import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00Z`)));
const httpsUrl = z.string().url().refine((v) => new URL(v).protocol === "https:");
export const sourceSchema = z.object({
  entryId: z.string().min(1), publisher: z.string().min(1), title: z.string().min(1),
  url: httpsUrl, publishedAt: isoDate.nullable(), quote: z.string().min(1),
});
export const entrySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(1), categoryId: z.string().min(1),
  countries: z.array(z.string().min(2)).min(1), industries: z.array(z.string()).min(1), audience: z.array(z.string()).min(1),
  summary: z.string().min(1), bodyMd: z.string(), scope: z.string().min(1),
  steps: z.array(z.object({ order: z.number().int().positive(), title: z.string().min(1), detail: z.string() })),
  cost: z.string().nullable(), duration: z.string().nullable(), pitfalls: z.array(z.string()),
  effectiveFrom: isoDate.nullable(), lastVerified: isoDate, reviewCycleDays: z.number().int().positive(),
  status: z.enum(["draft", "published", "expired"]), sources: z.array(sourceSchema).min(1), relatedIds: z.array(z.string()),
}).superRefine((entry, ctx) => {
  for (const source of entry.sources) if (source.entryId !== entry.slug) ctx.addIssue({ code: "custom", message: `Source ${source.url} has wrong entryId` });
});
export const categorySchema = z.object({ id: z.string().min(1), slug: z.string().regex(/^[a-z0-9-]+$/), name: z.string().min(1), parentId: z.string().nullable(), order: z.number().int() });
export const pathSchema = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/), title: z.string().min(1), summary: z.string().min(1), steps: z.array(z.object({ order: z.number().int().positive(), entryId: z.string().min(1), note: z.string() })).min(1) });
export const providerSchema = z.object({ id: z.string().min(1), name: z.string().min(1), type: z.string().min(1), countries: z.array(z.string()).min(1), services: z.array(z.string()).min(1), pricingModel: z.string().min(1), website: httpsUrl, verifiedAt: isoDate, isSponsor: z.boolean() });
export const changeLogSchema = z.object({ date: isoDate, entryId: z.string().min(1), changeType: z.enum(["created", "updated", "verified", "expired"]), before: z.string().nullable(), after: z.string().min(1), editor: z.string().min(1) });
```

`src/lib/content.ts` 使用 `node:fs`、`node:path` 同步读取构建时内容，缓存结果，并只公开非 draft：
```ts
import fs from "node:fs";
import path from "node:path";
import { entrySchema, categorySchema, pathSchema, providerSchema, changeLogSchema } from "./schemas";
import type { Entry, Category, Path, Provider, ChangeLog } from "./types";

const root = path.join(process.cwd(), "content");
function readJson<T>(file: string): T { return JSON.parse(fs.readFileSync(path.join(root, file), "utf8")) as T; }
export function getAllEntries(): Entry[] {
  const dir = path.join(root, "entries");
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((file) => entrySchema.parse(readJson(`entries/${file}`)));
}
export function getPublishedEntries(): Entry[] { return getAllEntries().filter((entry) => entry.status !== "draft"); }
export function getEntry(slug: string): Entry | undefined { return getPublishedEntries().find((entry) => entry.slug === slug); }
export function getCategories(): Category[] { return categorySchema.array().parse(readJson("categories.json")).sort((a, b) => a.order - b.order); }
export function getPaths(): Path[] { return pathSchema.array().parse(readJson("paths.json")); }
export function getProviders(): Provider[] { return providerSchema.array().parse(readJson("providers.json")); }
export function getChangeLogs(): ChangeLog[] { return changeLogSchema.array().parse(readJson("changelogs.json")).sort((a, b) => b.date.localeCompare(a.date)); }
```

`scripts/validate-content.ts` 除逐条 parse 外，必须检查 categoryId、relatedIds、Path.steps.entryId、ChangeLog.entryId 均指向存在的 slug/id，步骤 order 从 1 连续递增，公开条目恰好 6 条；错误格式为 `文件名: 字段路径: 原因`，发现任何错误时 `process.exitCode = 1`。

- [ ] **Step 4: 为无效关联写测试并验证**

`tests/unit/content.test.ts` 使用 `entrySchema.safeParse` 覆盖错误 `entryId`、非 HTTPS 来源、非法日期和缺失来源；断言 `success === false`，再解析一条完整合法 Entry 并断言 `success === true`。

Run:
```bash
npm run test && npm run typecheck
```
Expected: 全部 PASS，无 TypeScript 错误。

---

### Task 3: 研究并录入 6 条真实条目及运营数据

**Files:**
- Create: `content/entries/nigeria-soncap-building-materials.json`, `content/entries/kenya-customs-clearance.json`, `content/entries/kenya-pvoc-building-materials.json`, `content/entries/tanzania-pvoc-building-materials.json`, `content/entries/uganda-pvoc-building-materials.json`, `content/entries/ghana-building-materials-conformity.json`
- Modify: `content/categories.json`, `content/paths.json`, `content/providers.json`, `content/changelogs.json`
- Create: `tests/unit/published-content.test.ts`

**Interfaces:**
- Consumes: Task 2 的 schemas、读取函数与关联校验。
- Produces: 6 条公开 Entry、12 个 Category、3 条 Path、至少 3 家可公开核验网站的 Provider，以及覆盖所有条目的 ChangeLog。

- [ ] **Step 1: 逐条检索官方材料并记录证据**

对每个主题分别检索对应国家的海关、标准机构或正式合格评定机构。优先确认尼日利亚 SON/SONCAP、肯尼亚 KRA/KEBS、坦桑尼亚 TBS、乌干达 UNBS、加纳 GSA 的官方页面或官方 PDF。记录材料标题、机构、发布日期、HTTPS URL 和逐字原文引用；第三方文章只能帮助定位一手来源，不能作为费用、周期或强制要求的核心依据。

若某个候选主题找不到足以支撑核心结论的一手材料，不得编造；把该 JSON 的 status 保留为 draft，继续核验同主题的其他官方材料，直到 6 条 published 均满足规则。不得用降低证据标准来凑数。

- [ ] **Step 2: 写入结构化内容**

每个 Entry 的 `summary`、`scope`、`steps`、`cost`、`duration`、`pitfalls` 仅引用已记录证据。`cost` 或 `duration` 无明确官方依据时写 `null`；`sources[].quote` 保留原文语言，`bodyMd` 写中文解释但不扩大原句含义。`lastVerified` 使用实际完成核验的日期，`reviewCycleDays` 按来源稳定性设为 30、90 或 180，并在 ChangeLog 记录创建原因。

12 个分类固定为：进口准入、产品认证、清关申报、关税税费、增值税、原产地、标签包装、质量检验、物流运输、仓储、支付结算、外汇回流。3 条路径固定为：尼日利亚建材进口、肯尼亚建材清关、东非合格评定；路径只能引用 6 条已发布条目。

Provider 只录入官网可确认的名称、服务、覆盖国别和网站；无公开价格时 `pricingModel` 写“官网未公开，需询价”，不得把赞助字段默认设为 true。

- [ ] **Step 3: 写公开内容完整性测试**

`tests/unit/published-content.test.ts`：
```ts
import { describe, expect, it } from "vitest";
import { getPublishedEntries, getCategories, getPaths } from "@/lib/content";

describe("published knowledge base", () => {
  it("has six sourced entries, twelve categories and three valid paths", () => {
    const entries = getPublishedEntries();
    expect(entries).toHaveLength(6);
    expect(getCategories()).toHaveLength(12);
    expect(getPaths()).toHaveLength(3);
    for (const entry of entries) {
      expect(entry.sources.length).toBeGreaterThan(0);
      expect(entry.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const source of entry.sources) {
        expect(source.url).toMatch(/^https:\/\//);
        expect(source.quote.trim().length).toBeGreaterThan(0);
        expect(source.entryId).toBe(entry.slug);
      }
    }
    for (const route of getPaths()) for (const step of route.steps) expect(entries.some((entry) => entry.slug === step.entryId)).toBe(true);
  });
});
```

- [ ] **Step 4: 运行内容门禁并抽查原文**

Run:
```bash
npm run validate:content && npm run test -- tests/unit/published-content.test.ts
```
Expected: 校验输出 `Content valid: 6 published entries, 12 categories, 3 paths`，测试 PASS。人工逐条打开 6 条的 sources URL，核对引文确实存在于官方页面或 PDF；任一链接失效或引文不匹配时修正后再进入下一任务。

---

### Task 4: 设计系统、应用壳与共享内容组件

**Files:**
- Modify: `src/app/globals.css`, `src/app/layout.tsx`
- Create: `src/components/site-header.tsx`, `src/components/site-footer.tsx`, `src/components/search-box.tsx`, `src/components/review-badge.tsx`, `src/components/entry-card.tsx`, `src/components/source-list.tsx`, `src/components/empty-state.tsx`, `tests/unit/filter.test.ts`, `src/lib/filter.ts`

**Interfaces:**
- Produces: `ReviewBadge({entry})`、`EntryCard({entry})`、`SourceList({sources})`、`SearchBox({initialQuery?})`。
- Produces: `filterEntries(entries, filters)` 与 `EntryFilters`，供分类和搜索复用。

- [ ] **Step 1: 写组合筛选失败测试**

`tests/unit/filter.test.ts` 定义两条最小 Entry，验证国家 `NG`、行业 `ceramics`、受众 `factory`、`cost` 为 `free`/`paid`/`unknown`、更新时间 `30`/`90`/`all` 的组合筛选；无 `cost` 时归入 `unknown`，所有条件必须 AND，同一字段数组内按 OR 匹配。

Run: `npm run test -- tests/unit/filter.test.ts`
Expected: FAIL，因为 `filterEntries` 尚未实现。

- [ ] **Step 2: 实现纯筛选函数**

`src/lib/filter.ts` 导出：
```ts
import type { Entry } from "./types";
export interface EntryFilters { country?: string; industry?: string; audience?: string; cost?: "free" | "paid" | "unknown"; updated?: "30" | "90" | "all"; today: string }
export function filterEntries(entries: Entry[], filters: EntryFilters): Entry[] {
  const cutoff = filters.updated && filters.updated !== "all" ? Date.parse(`${filters.today}T00:00:00Z`) - Number(filters.updated) * 86_400_000 : null;
  return entries.filter((entry) => {
    if (filters.country && !entry.countries.includes(filters.country)) return false;
    if (filters.industry && !entry.industries.includes(filters.industry)) return false;
    if (filters.audience && !entry.audience.includes(filters.audience)) return false;
    const cost = entry.cost === null ? "unknown" : /免费|free/i.test(entry.cost) ? "free" : "paid";
    if (filters.cost && cost !== filters.cost) return false;
    if (cutoff !== null && Date.parse(`${entry.lastVerified}T00:00:00Z`) < cutoff) return false;
    return true;
  });
}
```

Run: `npm run test -- tests/unit/filter.test.ts`
Expected: PASS。

- [ ] **Step 3: 实现移动优先设计系统和共享组件**

`globals.css` 定义 `--background: #f7f8f5`、`--foreground: #17211b`、`--accent: #0b6b4f`、`--warning: #9a5b00`、正文与标题字体栈、48px 最小主要触控目标和可见 `:focus-visible`。Header 提供首页、国别内容入口、路径、服务商、关于；Footer 链接来源规则、更新日志和提交。

`ReviewBadge` 使用 `getReviewState` 和浏览器当前日期校正，文本只能为“已核验”“待复核”“已失效”，并显示具体核验日期；`EntryCard` 链接 `/e/${entry.slug}/`，展示摘要、国别、行业和 Badge；`SourceList` 每项显示机构、标题、日期或“发布日期未注明”、原文引用与可访问外链；`SearchBox` 提交到 `/search/?q=...`，空关键词禁用提交；`EmptyState` 提供清除筛选或返回首页操作。

- [ ] **Step 4: 运行静态检查**

Run: `npm run typecheck && npm run lint && npm run test`
Expected: 全部通过，无未使用导入和 hydration 警告。

---

### Task 5: 首页、分类、条目、国别与路径页面

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/app/c/[slug]/page.tsx`, `src/app/e/[slug]/page.tsx`, `src/app/country/[code]/page.tsx`, `src/app/p/[slug]/page.tsx`, `src/components/entry-filters.tsx`, `src/app/not-found.tsx`, `tests/e2e/core-pages.spec.ts`

**Interfaces:**
- Consumes: 内容读取函数、共享组件和 `filterEntries`。
- Produces: 所有核心静态路由；动态路由导出 `generateStaticParams()`，未知 slug 调用 `notFound()`。

- [ ] **Step 1: 实现首页数据区块**

首页从真实数据计算 12 个分类、3 条路径、当前日期前 7 天内的 ChangeLog，以及按 lastVerified 降序的 5 条最新条目。首屏搜索区域使用 `min-h-[33svh]`，主标题直接说明“非洲建材出海决策知识库”，没有官方来源数量的宣传数字。

- [ ] **Step 2: 实现分类筛选和静态路由**

`/c/[slug]` 的 `generateStaticParams` 返回 `getCategories().map(({slug}) => ({slug}))`。筛选组件把条件写入 URL searchParams；服务端根据分类和 searchParams 调用 `filterEntries`，移动端用原生 `<details>` 展开筛选，无需额外客户端状态。

- [ ] **Step 3: 严格实现条目页顺序**

`/e/[slug]` 依次渲染：标题标签与 Badge、summary、scope、按 order 排序的 steps、cost/duration（null 显示“官方来源未说明”）、SourceList、pitfalls、relatedIds 对应的 EntryCard、链接 `/submit/?type=correction&entry=${slug}`。`generateMetadata` 使用真实 title 和 summary；关联条目不存在时内容校验已在 Task 2 失败。

- [ ] **Step 4: 实现国别四块与有序路径**

国别路由使用公开条目中出现的国家代码生成静态参数；页面固定渲染“准入认证、税务关务、物流仓储、支付回流”四个 `<section>`，按国家及行业/分类关联条目，无内容时调用 EmptyState。路径页用 `Path.steps` 排序并逐步链接 Entry；第 N 步、note、费用周期和核验状态可见。

- [ ] **Step 5: 写浏览器断言并运行**

`tests/e2e/core-pages.spec.ts` 至少执行：
```ts
import { test, expect } from "@playwright/test";

test("home and core entry content render", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.locator("a[href^='/c/']")).toHaveCount(12);
  await page.goto("/e/nigeria-soncap-building-materials/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("尼日利亚");
  await expect(page.getByText("官方来源", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /发现错误/ })).toHaveAttribute("href", /type=correction/);
});

test("unknown entry returns not found", async ({ page }) => {
  const response = await page.goto("/e/not-a-real-entry/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: /返回首页/ })).toBeVisible();
});
```

Run: `npm run build`，随后用 `npx serve out` 临时启动静态站并执行 `BASE_URL=http://localhost:3000 npm run test:e2e -- tests/e2e/core-pages.spec.ts`，结束进程。
Expected: 核心路由、12 分类、条目顺序、纠错链接与 404 全部通过。

---

### Task 6: 服务商筛选与三家横向比对

**Files:**
- Create: `src/app/providers/page.tsx`, `src/components/provider-directory.tsx`, `src/components/provider-compare.tsx`, `tests/e2e/providers.spec.ts`

**Interfaces:**
- Consumes: `getProviders()`。
- Produces: 客户端 `ProviderDirectory({providers})`，筛选与选择状态不写入内容文件；`ProviderCompare({providers, onRemove})` 最多接收 3 家。

- [ ] **Step 1: 写交互测试**

Playwright 测试进入 `/providers/`，按国家筛选，勾选 3 家并断言比较表出现；第 4 个复选框禁用，移除 1 家后重新可用；赞助商标识和核验日期可见，网站链接均为 HTTPS 且 `target="_blank" rel="noreferrer"`。

- [ ] **Step 2: 实现最小客户端状态**

`ProviderDirectory` 使用 `useState<string[]>([])` 保存选择；`toggle` 在已选 3 家且当前未选时不变更状态。筛选条件为国家与服务，均为 AND；比较表按名称、类型、国家、服务、收费模式、核验日期、赞助标识逐行展示。无结果和未选择比较项均有明确提示。

- [ ] **Step 3: 验证**

Run: `npm run typecheck && npm run lint && npm run test:e2e -- tests/e2e/providers.spec.ts`
Expected: 类型和 lint 通过，3 家上限、筛选、移除和外链测试 PASS。

---

### Task 7: Pagefind 全文搜索、筛选与高亮

**Files:**
- Create: `src/app/search/page.tsx`, `src/components/search-results.tsx`, `src/types/pagefind.d.ts`, `tests/e2e/search.spec.ts`
- Modify: `src/components/search-box.tsx`, `.gitignore`, `README.md`

**Interfaces:**
- Produces: `SearchResults({entries})` 读取 URL 的 q 与筛选参数，调用 `/pagefind/pagefind.js` 的 `search(query)`，将结果 slug 映射回公开 Entry 后复用 `filterEntries`。
- Produces: 开发索引命令 `npm run index:dev`，生产构建命令 `npm run build`。

- [ ] **Step 1: 声明 Pagefind 的最小类型**

`src/types/pagefind.d.ts`：
```ts
export interface PagefindSearchResult { id: string; data(): Promise<{ url: string; excerpt: string; meta?: Record<string, string> }> }
export interface PagefindAPI { search(query: string): Promise<{ results: PagefindSearchResult[] }>; destroy?(): void }
declare global { interface Window { pagefind?: PagefindAPI } }
export {};
```

- [ ] **Step 2: 实现可恢复的索引加载和搜索**

`SearchResults` 仅在客户端动态插入 `/pagefind/pagefind.js`，脚本加载失败时显示“搜索索引不可用，请重试”与重试按钮。每个关键词调用 `window.pagefind.search(query)`，用 `Promise.all(results.map(result => result.data()))` 获取 URL 和 excerpt；URL 中的 `/e/<slug>/` 映射公开条目。空查询显示搜索提示，不请求索引；搜索竞态通过递增 request id 丢弃旧结果。excerpt 是 Pagefind 生成的高亮 HTML，只允许该字段使用 `dangerouslySetInnerHTML`，其他内容始终按文本渲染。

筛选条件变更写入 URL，结果数量为实际过滤后数量；空结果显示 EmptyState 与清除按钮。`public/pagefind/` 加入 `.gitignore`，README 明确：改内容后开发搜索前运行 `npm run index:dev`，生产构建自动索引 `out`。

- [ ] **Step 3: 实际生成索引并验证搜索**

Playwright 测试从首页搜索“清关”，等待结果，断言至少出现肯尼亚清关条目且 `<mark>` 可见；应用国家筛选后数量变化；复制带 q 的 URL 并重新打开仍保留关键词；搜索无意义字符串显示空状态。

Run:
```bash
npm run index:dev
npm run dev -- --hostname 127.0.0.1 --port 7100
```
另开进程运行 `BASE_URL=http://127.0.0.1:7100 npm run test:e2e -- tests/e2e/search.spec.ts`，测试后停止开发服务器。
Expected: Pagefind 请求返回 200，搜索、高亮、URL 恢复、筛选和空状态全部 PASS。

---

### Task 8: 信任页、更新日志与 GitHub Issue 提交

**Files:**
- Create: `src/app/about/page.tsx`, `src/app/sources/page.tsx`, `src/app/changelog/page.tsx`, `src/app/submit/page.tsx`, `src/components/submit-form.tsx`, `src/lib/github.ts`, `tests/unit/github.test.ts`, `tests/e2e/submit.spec.ts`, `.env.example`

**Interfaces:**
- Produces: `buildIssueUrl(repository, input): string` 和 `buildIssueMarkdown(input): string`；输入包含 type、entry、description、suggestion、sourceUrl、contact。
- Produces: 配置时打开预填 Issue；未配置时复制 Markdown 并显示未发送。

- [ ] **Step 1: 写 GitHub URL 与草稿失败测试**

`tests/unit/github.test.ts` 验证：
```ts
import { describe, expect, it } from "vitest";
import { buildIssueMarkdown, buildIssueUrl } from "@/lib/github";

const input = { type: "correction" as const, entry: "nigeria-soncap-building-materials", description: "日期需复核", suggestion: "请核对新公告", sourceUrl: "https://example.com/notice", contact: "" };

describe("GitHub issue draft", () => {
  it("creates a structured markdown draft", () => {
    const body = buildIssueMarkdown(input);
    expect(body).toContain("nigeria-soncap-building-materials");
    expect(body).toContain("日期需复核");
    expect(body).toContain("https://example.com/notice");
  });
  it("uses GitHub new issue with encoded title and body", () => {
    const url = new URL(buildIssueUrl("example-org/example-repo", input));
    expect(url.origin + url.pathname).toBe("https://github.com/example-org/example-repo/issues/new");
    expect(url.searchParams.get("body")).toContain("日期需复核");
    expect(url.searchParams.get("title")).toContain("纠错");
  });
  it("rejects invalid repository names", () => {
    expect(() => buildIssueUrl("https://github.com/not-valid", input)).toThrow("Invalid GitHub repository");
  });
});
```

Run: `npm run test -- tests/unit/github.test.ts`
Expected: FAIL，因为模块尚未实现。

- [ ] **Step 2: 实现纯函数**

`src/lib/github.ts`：
```ts
export interface IssueInput { type: "correction" | "entry"; entry: string; description: string; suggestion: string; sourceUrl: string; contact: string }
export function buildIssueMarkdown(input: IssueInput): string {
  return [`## 提交类型`, input.type === "correction" ? "纠错" : "新条目", `## 关联条目`, input.entry || "无", `## 问题或内容说明`, input.description, `## 建议修改`, input.suggestion || "无", `## 来源链接`, input.sourceUrl || "无", `## 联系方式`, input.contact || "未提供"].join("\n\n");
}
export function buildIssueUrl(repository: string, input: IssueInput): string {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository)) throw new Error("Invalid GitHub repository");
  const title = `${input.type === "correction" ? "纠错" : "新条目"}：${input.entry || input.description.slice(0, 30)}`;
  const params = new URLSearchParams({ title, body: buildIssueMarkdown(input) });
  return `https://github.com/${repository}/issues/new?${params.toString()}`;
}
```

Run: `npm run test -- tests/unit/github.test.ts`
Expected: 3 项 PASS。

- [ ] **Step 3: 实现表单与信任页面**

SubmitForm 从 searchParams 读取 type/entry，必填 description；sourceUrl 非空时只接受 HTTPS。仓库已配置时，提交按钮打开新标签页并显示“已在 GitHub 打开，需你确认提交”；弹窗被拦截时展示可点击链接。未配置时调用 `navigator.clipboard.writeText`，成功显示“草稿已复制，尚未发送”；剪贴板失败时显示只读 textarea 供手动复制。任何分支都保留表单状态。

`.env.example`：
```dotenv
# 接收纠错和新条目的公开仓库；不要在此放置令牌。
NEXT_PUBLIC_GITHUB_REPOSITORY=owner/repo
```

About 明确非官方和维护目的；Sources 写一手来源优先、引文与 null 规则；Changelog 按日期倒序展示 before/after/editor，并链接对应条目。

- [ ] **Step 4: 浏览器验证两种提交路径**

Playwright 测试未配置仓库时复制/手动草稿并断言“尚未发送”；配置 `NEXT_PUBLIC_GITHUB_REPOSITORY=example-org/example-repo` 重建后，拦截新页面并验证 GitHub URL 的 title/body 包含输入值。

Run: `npm run test && npm run typecheck && npm run lint && npm run test:e2e -- tests/e2e/submit.spec.ts`
Expected: 单测、静态检查和两条浏览器流程全部通过。

---

### Task 9: 全站浏览器验收、响应式与交付准备

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/navigation.spec.ts`, `README.md`
- Modify: 仅修改验收中实际发现缺陷的文件

**Interfaces:**
- Consumes: 全部页面和脚本。
- Produces: 可复现的开发、内容更新、索引、测试、构建与 GitHub 配置说明；最终可预览项目。

- [ ] **Step 1: 配置可重复浏览器测试**

`playwright.config.ts`：
```ts
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: process.env.BASE_URL ?? "http://127.0.0.1:7100", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 1000 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
```

Navigation 测试遍历 12 个分类链接、3 条路径、6 个条目、国别、服务商、搜索和 4 个信任页；断言无 500、无横向溢出 `document.documentElement.scrollWidth <= innerWidth + 1`，主导航、搜索、筛选、表单均可键盘聚焦，图片不依赖远程运行时加载。

- [ ] **Step 2: 完成 README**

README 必须包含：
```bash
npm install
cp .env.example .env.local
npm run validate:content
npm run index:dev
npm run dev -- --hostname 0.0.0.0 --port 7100
```
并说明 `.env.local` 中把 `owner/repo` 换成真实仓库；未配置时只复制草稿。内容更新步骤固定为：修改 JSON → 填 ChangeLog → 核对官方引文 → `npm run validate:content` → `npm run test` → `npm run build` → 部署 `out`。不得宣称表单会自动创建 Issue。

- [ ] **Step 3: 执行完整质量门禁**

Run:
```bash
npm run validate:content
npm run test
npm run typecheck
npm run lint
npm run build
npm run index:dev
npm run dev -- --hostname 127.0.0.1 --port 7100
```
另开进程运行 `npm run test:e2e`，完成后停止开发服务器。
Expected: 6 条内容校验通过；所有单测、类型、lint、构建通过；桌面和移动端 E2E 全绿；`out/pagefind` 存在。

- [ ] **Step 4: 最终人工抽查并准备预览**

在浏览器实际查看首页、尼日利亚条目、肯尼亚清关、搜索“清关”、服务商三家比对、更新日志和提交页。逐条打开 6 个条目的至少一个官方来源，确认引文、发布日期和结论一致。修复任何死按钮、布局溢出、移动端遮挡、错误链接或未说明的 null。

最后再次启动 `npm run dev -- --hostname 0.0.0.0 --port 7100` 做预览确认，随后停止所有 npm、Node、Next.js 进程。交付只报告实际通过的检查、项目绝对根目录和预览链接，不把未配置 GitHub 仓库描述为已能自动提交。
