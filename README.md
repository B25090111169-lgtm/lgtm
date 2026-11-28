# 非洲建材出海决策知识库

基于 Next.js 静态导出的中文知识库，公开条目来自 `content/`，全文搜索由 Pagefind 提供。

## 本地开发

```bash
npm install
npm run dev
```

修改内容后，在开发搜索功能前重新生成真实索引：

```bash
npm run index:dev
```

该命令构建站点，并将 Pagefind 索引写入 `public/pagefind/`，供 Next.js 开发服务器通过 `/pagefind/pagefind.js` 加载。生成的索引已加入 `.gitignore`，不要提交。

## 生产构建

```bash
npm run build
```

生产构建先执行 `next build`，再自动对 `out/` 运行 Pagefind；部署完整的 `out/` 目录即可，无需另行生成索引。

## 验证

```bash
npm test
npm run typecheck
npm run lint
```

搜索端到端测试需要先运行 `npm run index:dev` 和开发服务器，再执行：

```bash
BASE_URL=http://127.0.0.1:7100 npm run test:e2e -- tests/e2e/search.spec.ts
```
