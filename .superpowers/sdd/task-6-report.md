# Task 6 实施与验证报告：服务商筛选与三家横向比对

## 1. 基线、范围与约束

- 工作区：`/Users/leo/Documents/kimi/tasks/2026-11-28/09-53-41-9c362e0e`
- 分支：`feature/knowledge-base`
- 基线：`4571b15`（`test: derive recent changes from rolling window`）
- 实施开始时工作树干净；Node.js 为 `v24.22.1`，npm 为 `11.12.1`。
- 只执行本地提交，不推送远程。
- 未修改 `content/providers.json`，未新增、推测或改写任何服务商事实，也未增加后端。

实施前读取并遵循：

- `.superpowers/sdd/task-6-brief.md`
- 根目录 `AGENTS.md` 与 `node_modules/next/AGENTS.md`
- 既有 `Provider`、`providerSchema`、`getProviders()`、真实服务商 JSON、共享页面和组件
- Next.js 16.4.6 随包的 `use-client.md` 与 Server/Client Components 指南
- 既有归档式视觉、CJK 字体、48px 触控目标、移动优先和静态导出测试方式

## 2. TDD 记录

### 2.1 RED：先写 Playwright 行为测试

新增 `tests/e2e/providers.spec.ts`，在实现前覆盖：

1. 国家与服务筛选按 AND 组合，结果数量与具体服务商正确。
2. 无结果时显示明确空状态，可清除筛选并恢复全部结果。
3. 未选择时显示比较空状态；选择真实 3 家后出现比较表。
4. 比较表依次包含名称、类型、国家、服务、收费模式、核验日期和赞助标识七行。
5. 移除一家后比较列减少、对应复选框恢复未选，可重新选择。
6. 第四家未选复选框在达到三家上限后禁用，移除一家后恢复，可再选第四家。
7. 复选框可聚焦并用空格键切换。
8. 所有官网链接保持内容中的 HTTPS URL，且具有 `target="_blank"` 与 `rel="noreferrer"`。
9. 每张服务商卡片显示真实核验日期和非赞助商标识。
10. 375px 视口选择三家后页面本身无横向溢出；宽表仅在自身滚动区域内滚动。

对基线 `out` 启动真实静态服务器后执行：

```sh
BASE_URL=http://127.0.0.1:3000 npm run test:e2e -- tests/e2e/providers.spec.ts
```

RED 结果为 4 条失败：

- 真实路由测试收到既有“页面未找到”，而不是“服务商目录”。
- 比较空状态、复选框等交互元素不存在。
- 四家夹具测试因 `ProviderDirectory` 模块尚不存在而失败。

随后停止基线服务器，再开始生产实现。

### 2.2 GREEN

实现页面、客户端目录、比较组件和样式后，构建新的真实静态输出并运行同一测试文件：

```text
4 passed (1.1s)
```

首次 lint 仅发现一个未使用的 `hasActiveFilters` 变量，删除后完整 lint 无错误或警告。没有通过放宽断言、跳过交互或修改内容 JSON 使测试通过。

## 3. 实现说明

### 3.1 服务端页面 `/providers/`

`src/app/providers/page.tsx`：

- 通过既有 `getProviders()` 读取内容，没有平行数据读取或新增事实来源。
- 提供中文 title、description、H1 与用途说明。
- 明确说明赞助标识不构成服务质量推荐或担保。
- 将可序列化的 `Provider[]` 传给客户端 `ProviderDirectory`。

### 3.2 筛选与选择状态

`src/components/provider-directory.tsx`：

- 按 Next 16 指南在文件顶部声明 `"use client"`。
- 使用 `useState` 保存国家、服务和 `useState<string[]>([])` 选择 ID；状态不写入内容文件或 URL。
- 国家、服务选项均从传入 Provider 数组去重生成。
- 筛选逻辑为国家匹配与服务匹配的 AND；空条件不限制对应字段。
- `toggle` 使用函数式状态更新：已选时移除；未选且已有三家时返回原数组；否则追加。
- 已达三家时只禁用未选复选框，已选复选框仍可取消。
- 筛选只改变目录可见项，不清空选择；已选项仍留在比较表。
- 选择数量和三家上限使用可见文本与 `aria-live="polite"`；复选框通过 `aria-describedby` 关联该说明。
- 无结果时显示“没有找到匹配服务商”，解释双条件同时满足，并提供真实清除筛选按钮。
- 未选择时由 `ProviderCompare` 显示“尚未选择服务商”及操作提示。

### 3.3 三家横向比对

`src/components/provider-compare.tsx`：

- 接口严格为 `ProviderCompare({ providers, onRemove })`。
- 每列使用服务商名称作为列头，并提供带服务商名称的“移除”按钮。
- 表体固定按以下顺序逐行展示：`name`、`type`、`countries`、`services`、`pricing`、`verified`、`sponsor`。
- 核验日期使用 `<time dateTime>`；赞助状态明确输出“赞助商”或“非赞助商”。
- 表具有 `aria-label="服务商横向比对"`；横向滚动区域是可聚焦的命名 region。

### 3.4 外链与视觉

- 卡片直接复用每个 Provider 的 `website`，链接为 HTTPS，统一 `target="_blank" rel="noreferrer"`。
- 新标签页行为另有屏幕阅读器文本。
- 卡片展示名称、类型、国家、服务、收费模式、核验日期与商业标识。
- 新 CSS 复用既有背景、正文、蓝链接、muted、rule 与字体 token；无渐变、远程图片或营销装饰。
- 复选框、移除与清除按钮均为原生可键盘操作控件，主要触控目标保持至少 48px。
- 比较表宽内容限制在 `overflow-x: auto` 容器内，375px 浏览器断言确认页面无整体横向溢出。

### 3.5 第四家测试夹具与依赖

正式内容只有 SGS、Intertek、Cotecna 三家。为同时满足“不新增服务商声明”和“验证第四家禁用”，Playwright 使用三家真实 Provider 对象加一条明确命名为“第四家测试服务商”的虚构测试记录，在内存中打包并挂载真实 `ProviderDirectory` 组件。

- 虚构记录只存在于测试运行时，不进入生产内容、路由、后端或静态导出。
- 真实 `/providers/` 的筛选、三家比较、移除、键盘操作、外链、日期、标识和移动布局仍全部通过 `out` 静态页面验证。
- 夹具使用项目现有 esbuild 打包能力；为避免依赖间接 hoist，已在 `devDependencies` 显式锁定 `esbuild@0.28.2`，并更新 lockfile。它不参与生产运行。

## 4. 最终验证证据

### 4.1 完整单元测试、类型与 lint

最终执行：

```sh
npm run test && npm run typecheck && npm run lint
```

结果：

- Vitest：8 个测试文件、50 条测试全部通过。
- TypeScript：`tsc --noEmit` 通过。
- ESLint：通过，无错误或警告。

### 4.2 真实生产静态构建

最终执行：

```sh
npm run build
```

结果：

- Next.js 16.4.6 Turbopack 编译、构建内 TypeScript 检查和静态导出成功。
- `/providers` 显示为静态预渲染路由。
- 共生成 31 个 HTML 页面。
- Pagefind 成功索引 31 页、1 种语言（zh-cn）、2820 词。
- Pagefind 仍输出既有“没有 `data-pagefind-body`，索引全部 body”的提示，不影响成功退出。
- 单独读取 `out/providers/index.html`，确认 H1、3 条真实内容记录、官网 URL 和核验日期均存在于实际导出文件。

### 4.3 聚焦浏览器测试

对最终 `out` 启动静态服务器并执行：

```sh
BASE_URL=http://127.0.0.1:3000 npm run test:e2e -- tests/e2e/providers.spec.ts
```

结果：`4 passed (1.1s)`。

### 4.4 全量浏览器回归

执行：

```sh
BASE_URL=http://127.0.0.1:3000 npm run test:e2e -- tests/e2e
```

结果：`14 passed (1.5s)`，其中既有核心页面 10 条与新增服务商 4 条全部通过。

曾额外尝试不带路径的 `npm run test:e2e`。由于项目没有 Playwright `testDir` 配置，该命令同时收集 `tests/unit` 的 Vitest 文件，出现 Next 模块解析和 Vitest suite 读取错误；这不是页面断言失败。随后按现有项目结构显式限定 `tests/e2e`，14 条全部通过。未为这次额外尝试修改测试框架配置或生产代码。

浏览器进程仅输出环境已有的 `NO_COLOR` 与 `FORCE_COLOR` 同时设置提示；不影响断言或退出码。

## 5. 自审与清理

- `git diff --check` 通过。
- 搜索新增 Provider 组件，无 TODO、FIXME、console、占位 href 或 HTTP 外链。
- 未修改内容文件，未增加服务质量、价格、覆盖范围或赞助关系声明。
- 未添加计划外路由、按钮或后端。
- 正式数据的三家上限、第四家禁用、移除恢复、AND 筛选、双空状态、七行比较、HTTPS 外链属性和键盘操作均有自动化证据。
- 所有静态服务器任务均已停止；最终 `TaskList` 无活动后台任务。
- 未推送远程。

## 6. 文件清单

新增：

- `src/app/providers/page.tsx`
- `src/components/provider-directory.tsx`
- `src/components/provider-compare.tsx`
- `tests/e2e/providers.spec.ts`
- `.superpowers/sdd/task-6-report.md`

修改：

- `src/app/globals.css`
- `package.json`
- `package-lock.json`

## 7. 注意事项

- 正式 Provider 内容目前只有三家，因此真实页面不会出现第四张卡片；第四家边界由不进入产物的虚构夹具覆盖。若未来内容增加真实第四家，同一客户端逻辑和禁用行为无需改变。
- 无未解决测试失败、构建错误、活动服务器或远程推送。
