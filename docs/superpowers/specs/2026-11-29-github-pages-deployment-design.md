# GitHub Pages 自动部署设计

## 目标与范围

将 `B25090111169-lgtm/lgtm` 的 `main` 分支自动发布到 `https://b25090111169-lgtm.github.io/lgtm/`。每次推送 `main` 后，GitHub Actions 运行测试、构建 Next.js 静态站点及 Pagefind 索引，并发布 `out/`。本次不包含自定义域名、后端服务或自动创建 GitHub Issue。

## 当前约束

- 项目在生产环境使用 Next.js 静态导出，部署目录为 `out/`。
- GitHub Pages 项目站点位于 `/lgtm/` 子路径，因此资源、站内导航和搜索不能只验证域名根路径。
- `next/link` 和 `next/router` 会应用 Next.js `basePath`，但原生搜索表单及 Pagefind 的动态模块地址需要显式使用同一前缀。
- 本地开发继续运行在站点根路径，不应因 Pages 配置变成只能访问 `/lgtm/`。
- 构建产物和 Pagefind 索引继续由 `.gitignore` 排除，不直接提交到 `main`。

## 部署方案

采用 GitHub Actions 自动部署，不使用手动 `gh-pages` 分支，也不把生成文件提交到 `main/docs/`。

新增 `.github/workflows/deploy-pages.yml`，由 `main` 推送和手动 `workflow_dispatch` 触发。工作流使用 Node.js 22，依次执行：

1. 检出仓库并以 `npm ci` 安装锁定依赖。
2. 运行单元测试、代码规范和类型检查。
3. 设置 `NEXT_PUBLIC_BASE_PATH=/lgtm` 和 `NEXT_PUBLIC_GITHUB_REPOSITORY=B25090111169-lgtm/lgtm`，执行 `npm run build`。
4. 配置 GitHub Pages，上传完整 `out/` 目录并部署。

工作流权限遵循最小原则：`contents: read`、`pages: write`、`id-token: write`。使用 Pages 并发组，进行中的部署不被取消，新的部署排队。仓库 Pages 构建类型设为 GitHub Actions。

## 路径兼容

在 Next.js 配置中，从 `NEXT_PUBLIC_BASE_PATH` 读取构建时的 `basePath`；未设置时保持空字符串。只有 Pages 构建显式传入 `/lgtm`。

提供一个共用的路径辅助方法，给原生搜索表单的 `action` 和 Pagefind 动态模块地址添加相同前缀。不得给 `next/link` 或 `next/router` 再手工添加前缀，避免生成 `/lgtm/lgtm/`。

在 `public/` 中加入 `.nojekyll`，确保 `_next/` 等目录不会被 Pages 的 Jekyll 处理忽略。

## 错误处理

- 任一测试、类型检查或构建步骤失败时，工作流停止，不发布不完整产物。
- 部署失败不修改 `main` 源码；修复后重新运行同一工作流。
- 公开验收若发现首页、资源、跳转或搜索异常，不宣称发布完成；先定位路径或部署状态，再修复并重新部署。

## 验证与完成标准

实施前新增或更新自动化测试，先证明 Pages 子路径场景在当前实现下失败，再完成修复。

实施后必须通过：

- 全部单元测试、ESLint 和 TypeScript 检查。
- 本地普通开发启动回归测试，确认 `npm run dev` 仍接受预览器的 `--host` 参数。
- 带 `NEXT_PUBLIC_BASE_PATH=/lgtm` 的生产构建，确认 `out/` 包含页面、静态资源、404 页面和 Pagefind 索引。
- GitHub Actions 工作流成功完成。
- 公开地址首页返回 HTTP 200，页面标题正确，无浏览器控制台异常或失败资源请求。
- 至少一个 `next/link` 跳转、原生搜索表单和 Pagefind 搜索在 `/lgtm/` 下正常工作。
- 未知路径返回 HTTP 404。

完成报告只提供实际验证成功的公开地址；若 Actions、权限或网络阻塞，则明确报告未完成项。
