# Task 5 实施与测试证据：首页、分类、条目、国别与路径页面

## 1. 基线与范围

- 工作区：`/Users/leo/Documents/kimi/tasks/2026-11-28/09-53-41-9c362e0e`
- 分支：`feature/knowledge-base`
- 基线：`601b66f`（`fix: separate register columns and prevent overflow`）
- 实施开始时 `git status --short` 无输出。
- 只执行本地提交，不推送远程。

实施前读取：

- `.superpowers/sdd/task-5-brief.md`
- 根目录 `AGENTS.md` 与 `node_modules/next/AGENTS.md`
- 设计说明和实施计划中的 Task 5、条目顺序、国别与路径约束
- Next.js 16.4.6 随包文档：
  - `generate-static-params.md`
  - `generate-metadata.md`
  - `not-found.md`
  - `not-found.js` 文件约定
  - `page.md` 中异步 `params` / `searchParams` 及静态渲染约束
- 既有 `content.ts`、`filter.ts`、类型定义和共享组件，复用既有接口，没有另建平行内容读取或卡片组件。

## 2. TDD 记录

### 2.1 RED：先写浏览器行为断言

在页面实现前创建 `tests/e2e/core-pages.spec.ts`，覆盖：

1. 首页搜索框、真实 12 分类、3 路径、近 7 天 ChangeLog 和 5 条最新核验条目。
2. 分类页原生 `details`、组合筛选、URL 查询参数、直接打开分享 URL 和空状态。
3. 条目页标题、官方来源、纠错链接和绑定内容顺序。
4. `cost` / `duration` 为 null 时的两处“官方来源未说明”及关联 EntryCard。
5. 国别页固定四块和无内容空状态。
6. 路径步骤顺序、note、费用、周期、核验状态和条目链接。
7. 四类动态路由未知 slug 的真实 HTTP 404 与返回首页链接。

先对基线静态导出执行：

```sh
npx --yes serve out -l 3000
BASE_URL=http://127.0.0.1:3000 npm run test:e2e -- tests/e2e/core-pages.spec.ts
```

结果：10 条测试失败。首次运行时前两条因 `npx serve` 尚未就绪而出现 `ERR_CONNECTION_REFUSED`；服务器就绪后立即单独重跑这两条，分别因首页缺少搜索框、分类路由返回 404 而失败。其余测试因核心路由或自定义 404 尚未实现而失败。该轮服务器随后停止。

### 2.2 GREEN 与测试夹具核对

实现页面后，首次 GREEN 执行为 9 通过、1 失败。失败断言把 `product-certification` 写成 5 条，但真实内容中 Ghana 条目属于 `quality-inspection`，该分类实际为 4 条；按内容 JSON 修正测试预期，没有改生产代码凑数。

随后分类测试又在 Ghana 的 `GH` 选项处超时。通过 `DEBUG=pw:api` 逐步追踪确认：

- 原生详情展开成功。
- `country=KE` 提交后 URL 和结果均正确更新。
- 直接打开 `country=NG` 后结果和表单值正确恢复。
- 失败仅因 `GH` 不属于当前分类的国别选项。

将空状态用例改为当前分类真实存在的 `country=NG` 加不匹配的 `cost=free`。没有放宽功能断言或添加虚假选项。

最终聚焦结果：10 条浏览器测试全部通过。

## 3. 实现证据

### 3.1 首页 `/`

`src/app/page.tsx` 完全替换默认 Next 脚手架：

- 首屏搜索区使用约束指定的 `min-h-[33svh]`。
- H1 为“非洲建材出海决策知识库”。
- 分类来自 `getCategories()`，实际渲染 12 个 `/c/[slug]/` 链接。
- 路径来自 `getPaths()`，实际渲染 3 个真实路径及摘要。
- 政策变更来自 `getChangeLogs()`，以构建日期的 UTC 日历日为基准，保留不晚于当天且不早于 7 天 cutoff 的记录；每条链接到真实公开 Entry，并显示日期、真实变更类型和 `after`。
- 最新条目来自 `getPublishedEntries()`，按 `lastVerified` 降序、slug 作为同日期稳定次序，取前 5 条并复用 EntryCard。
- 没有官方来源总数或其他宣传数字。
- 删除未被使用的 `public/file.svg`、`globe.svg`、`next.svg`、`vercel.svg`、`window.svg`；最终 `out` 中也不再存在这些文件。

### 3.2 分类 `/c/[slug]`

- `generateStaticParams()` 严格使用 `getCategories().map(({ slug }) => ({ slug }))`。
- 页面按真实 `categoryId` 过滤公开条目；不存在分类调用 `notFound()`。
- `dynamicParams = false` 防止静态导出把未生成 slug 当作可动态生成内容。
- `generateMetadata` 使用真实分类名称。
- 筛选字段为国别、行业、适用对象、费用类型和核验时间；复用 `filterEntries`。
- 移动端使用原生 `details/summary`，无需额外展开状态；有激活筛选时自动展开。
- 结果区复用既有 ruled register 表头和 EntryCard；无结果复用 EmptyState 并提供清除筛选链接。

### 3.3 静态导出下的 URL 筛选决策

任务原始 Step 2 建议服务端读取 `searchParams`，但用户补充约束明确要求在纯静态 HTML 中实际可用。Next 16 随包文档说明 `searchParams` 是请求期 API，其值不能预先知道；静态导出后，查询字符串变化不会触发新的服务端渲染。因此没有使用会误导为“服务器可更新”的实现。

实际方案：

- 分类 Server Component 只负责真实分类、公开内容和静态参数。
- 小组件 `EntryFilters` 使用 Next 16 Client Component 的 `useSearchParams` 读取当前查询字符串，并调用同一个纯函数 `filterEntries`。
- 提交时用 `URLSearchParams` 和 `router.push` 更新当前路径；空条件不写入 URL，`updated=all` 规范化为无该参数。
- 直接打开或分享 `/c/product-certification/?country=NG` 可在浏览器中恢复条件与结果。
- 用 `Suspense` 包裹读取查询参数的客户端边界，满足 Next 16 静态构建要求。
- 无额外表单展开状态；表单值以当前查询字符串为 key 重置，导航后保持一致。

该行为已通过真实 `npx serve out` 静态服务器验证，而不是只在 Next 开发服务器中验证。

### 3.4 条目 `/e/[slug]`

- 静态参数来自 `getPublishedEntries()`；未知 slug 在页面和 metadata 中均调用 `notFound()`。
- `generateMetadata` 使用真实 `entry.title` 与 `entry.summary`。
- 标题区显示分类、国别、行业、受众标签及 ReviewBadge。
- 内容顺序严格为：
  1. `summary`
  2. `scope`
  3. `steps`（按 `order` 排序）
  4. `cost-duration`
  5. `sources`（SourceList）
  6. `pitfalls`
  7. `related`（真实 relatedIds 对应 EntryCard）
  8. 纠错 footer
- 浏览器测试直接读取全部 `data-entry-section` 并按数组断言上述顺序。
- `cost` 和 `duration` 各自使用 `entry.value ?? "官方来源未说明"`，没有把 null 改为 0、免费或估算值。
- 纠错链接严格为 `/submit/?type=correction&entry=${slug}`。
- 未另写关联缺失的兜底内容逻辑；关联完整性由既有内容校验负责。

### 3.5 国别 `/country/[code]`

- 静态参数来自公开 Entry 的 `countries` 去重集合，实际生成 GH、KE、NG、TZ、UG。
- 固定且按序输出四个顶层 section：准入认证、税务关务、物流仓储、支付回流。
- 先按国家代码筛选，再按分类 ID 或行业关键词关联四个主题；未新增内容实体。
- 无内容主题复用 EmptyState，不补写任何未核验信息。
- 未知国家代码调用 `notFound()`。

### 3.6 路径 `/p/[slug]`

- 静态参数来自 `getPaths()`，未知路径调用 `notFound()`。
- 使用 `Path.steps` 的 `order` 排序。
- 每步显示“第 N 步”、真实 Entry 标题链接、note、ReviewBadge、费用和周期。
- null 费用/周期同样显示“官方来源未说明”。
- `generateMetadata` 使用真实路径标题与摘要。

### 3.7 404 与视觉

- 新增根级 `app/not-found.tsx`，包含明确中文说明和“返回首页”链接。
- 四类未知 slug 在真实静态服务器上均返回 HTTP 404，不只是显示 404 文案。
- 新增样式复用既有 `--background`、`--foreground`、`--accent`、`--rule`、`--muted`、状态色及字体 token。
- 保持暖白背景、经典蓝来源链接、横纵分隔线、CJK 系统字体、移动优先与 48px 触控目标。
- 没有渐变、远程图片、营销横幅或装饰性嵌套卡片。

## 4. 最终验证命令与结果

### 4.1 完整单测、类型和 lint

```sh
npm run test && npm run typecheck && npm run lint
```

结果：

- Vitest：8 个文件，50 条测试全部通过。
- TypeScript：`tsc --noEmit` 通过。
- ESLint：通过，无错误或警告。

### 4.2 生产静态导出和 Pagefind

```sh
npm run build
```

结果：

- Next.js 16.4.6 Turbopack 编译、类型检查、30 个静态页面生成成功。
- 路由计数：首页 1、分类 12、条目 6、国别 5、路径 3，加上 not-found 等导出页面共 30 个 HTML 页面。
- Pagefind 1.6.0：索引 30 页、1 种语言（zh-cn）、2737 词，成功生成 `out/pagefind/pagefind-entry.json`。
- Pagefind 仍提示没有 `data-pagefind-body`，因此索引所有 body；这是既有索引配置提示，不影响成功退出。

### 4.3 最终真实静态站浏览器测试

```sh
npx --yes serve out -l 3000
BASE_URL=http://localhost:3000 npm run test:e2e -- tests/e2e/core-pages.spec.ts
```

结果：`10 passed (1.3s)`。

最终服务器已通过任务控制停止；`TaskList` 显示无活动后台任务。没有使用 `nohup`、`disown` 或其他遗留服务器方式。

### 4.4 导出物与差异自审

- 核实首页、分类、条目、国别、路径和 `out/404.html` 文件均真实存在。
- 核实 Pagefind 入口文件存在，五个脚手架 SVG 在最终导出中均不存在。
- `git diff --check` 通过。
- 搜索 `src`，无默认首页文案、Next/Vercel 图片引用或 Deploy Now 链接。
- 测试运行输出仅有环境已有 `NO_COLOR` 与 `FORCE_COLOR` 同时设置的 Node 提示；不影响断言或退出码。

## 5. 文件清单

修改：

- `src/app/page.tsx`
- `src/app/globals.css`

新增：

- `src/app/c/[slug]/page.tsx`
- `src/app/e/[slug]/page.tsx`
- `src/app/country/[code]/page.tsx`
- `src/app/p/[slug]/page.tsx`
- `src/components/entry-filters.tsx`
- `src/app/not-found.tsx`
- `tests/e2e/core-pages.spec.ts`

删除：

- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`
- `public/vercel.svg`
- `public/window.svg`

## 6. 遗留事项

- 本任务没有实现 `/search`、`/submit`、`/providers`、`/about` 等后续任务页面；既有导航和纠错链接按计划指向这些后续路由。
- 分类筛选依赖客户端 JavaScript 处理查询参数，这是纯静态导出下实现即时 URL 筛选的明确取舍；直接打开带查询参数的静态 HTML 已验证可用。
- 无未解决测试失败、构建错误、活动测试服务器或远程推送。


## 7. Review 修正：滚动七天窗口的确定性浏览器断言

### 7.1 缺陷与修改

Review 指出 `tests/e2e/core-pages.spec.ts` 将首页近 7 天 ChangeLog 数量永久写为 6；随着 fixtures 变旧，这会与首页正确的滚动时间窗口冲突。

本次仅修改测试，不改首页生产行为：

- 从真实 `content/changelogs.json` 导入记录。
- 在测试中使用与首页相同的 UTC 日历日计算：`new Date().toISOString().slice(0, 10)`、当天 `T00:00:00Z`、7 × 86,400,000ms cutoff，并同时排除未来日期。
- `data-home-changes li` 的期望数量改为 `expectedRecentChanges.length`。
- 同时移除固定的 KRA 文案断言；改为遍历同一 `expectedRecentChanges`，逐条断言真实 `after` 文本。否则记录全部超出窗口后，即使数量断言归零，固定文案仍会造成第二类时间依赖失败。
- Node 当前运行环境要求 JSON import attribute，因此最终导入形式为 `import changeLogs from "../../content/changelogs.json" with { type: "json" }`。
- 测试仍通过 HTTP 访问实际 `out` 构建产物，没有改为主观 mock、跳过断言或修改生产窗口。

### 7.2 验证证据

修改后执行：

```sh
npm run test && npm run typecheck && npm run lint && npm run build
```

结果：

- Vitest：8 个文件、50 条测试全部通过。
- TypeScript 与 ESLint 通过。
- Next.js 静态构建成功生成 30 页。
- Pagefind 成功索引 30 页、1 种语言、2737 词。

随后启动真实静态输出：

```sh
npx --yes serve out -l 3000
BASE_URL=http://localhost:3000 npm run test:e2e -- tests/e2e/core-pages.spec.ts
```

第一次执行在收集测试时报告 JSON 模块需要 `type: "json"` import attribute，因此显示 `No tests found`；这不是页面断言失败。补上运行时要求的 import attribute 后，使用同一实际构建产物重新执行，结果为：`10 passed (1.3s)`。

最终再次执行：

```sh
npm run test && npm run typecheck && npm run lint
```

结果：50 条单元测试全部通过，TypeScript 与 ESLint 均通过。静态服务器已停止，无活动测试或静态服务器任务；未推送远程。
