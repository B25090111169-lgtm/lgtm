# 非洲建材出海决策知识库

基于 Next.js 静态导出的中文知识库。公开条目来自 `content/`，全文搜索由 Pagefind 提供；首页源码位于 `src/app/page.tsx`。

## 环境与本地开发

`.nvmrc` 约定的目标运行版本为 Node.js 22。若本机已有 Node 22，优先用它执行安装、测试和构建。

```bash
npm install
cp .env.example .env.local
npm run validate:content
npm run index:dev
npm run dev -- --hostname 0.0.0.0 --port 7100
```

`index:dev` 会构建站点，并将真实 Pagefind 索引写入 `public/pagefind/`，供开发服务器通过 `/pagefind/pagefind.js` 加载。索引已加入 `.gitignore`，不要提交。

打开 `http://127.0.0.1:7100/` 查看本地站点；`0.0.0.0` 监听地址也允许同一网络中的设备访问。

## 纠错与新条目草稿

`.env.example` 中的 `NEXT_PUBLIC_GITHUB_REPOSITORY` 默认留空；如需启用 GitHub 分支，在 `.env.local` 中将其设为真实公开仓库，例如 `NEXT_PUBLIC_GITHUB_REPOSITORY=example-org/example-repo`。文件注释中的示例仅供复制，不会自动启用。

- 留空、未配置或保留 `owner/repo` 占位值时，表单只复制草稿，不发送内容。
- 配置真实仓库后，表单只打开预填的 GitHub Issue 页面，仍需用户登录并确认；它不会自动创建 Issue。
- 剪贴板不可用或浏览器阻止新标签页时，页面提供手动复制或打开链接的回退方式。

## 内容更新

按以下顺序更新：

1. 修改 `content/` 中的 JSON。
2. 在 `content/changelogs.json` 填写 ChangeLog。
3. 打开并核对官方引文、发布日期和结论。
4. 运行 `npm run validate:content`。
5. 运行 `npm run test`。
6. 运行 `npm run build`。
7. 部署完整的 `out/` 目录。

## 质量检查

```bash
npm run validate:content
npm run test
npm run typecheck
npm run lint
npm run build
npm run index:dev
```

`npm run build` 先执行静态导出，再自动为 `out/` 生成 Pagefind 索引。生产部署必须包含 `out/pagefind/`。

浏览器测试使用 `tests/e2e/` 下的用例，分别运行 1440 × 1000 桌面和 390 × 844 触屏移动端项目。先启动上述开发服务器，再执行：

```bash
BASE_URL=http://127.0.0.1:7100 npm run test:e2e
```

首次在新机器运行前，如尚未安装 Chromium，可执行 `npx playwright install chromium`。

## 静态导出与 404 验证

```bash
npm run build
npm run serve:static -- --hostname 127.0.0.1 --port 7101
```

该静态服务器直接提供 `out/`；已知目录映射到对应的 `index.html`，未知路径返回 HTTP 404 和应用导出的 `404.html`，不是通用服务器默认错误页。可在另一终端对静态版本运行完整浏览器验收：

```bash
BASE_URL=http://127.0.0.1:7101 npm run test:e2e
```

静态搜索、筛选和表单均在浏览器端运行；部署其他静态服务器时，也应把未知路径映射到 `404.html` 并保留 404 状态码。

## GitHub Pages 自动部署

公开地址为 `https://b25090111169-lgtm.github.io/lgtm/`。推送 `main` 会触发 `.github/workflows/deploy-pages.yml`；也可在 GitHub Actions 中手动运行 `Deploy GitHub Pages`。工作流依次运行测试、ESLint、TypeScript 检查、Next.js 静态导出和 Pagefind 索引，再发布完整 `out/`。

本地复现 Pages 构建：

```bash
NEXT_PUBLIC_BASE_PATH=/lgtm \
NEXT_PUBLIC_GITHUB_REPOSITORY=B25090111169-lgtm/lgtm \
npm run build
```

本地开发不设置 `NEXT_PUBLIC_BASE_PATH`，仍从 `/` 访问。不要给 `next/link` 或 `next/router` 重复添加 `/lgtm`。
