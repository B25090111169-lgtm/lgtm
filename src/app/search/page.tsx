import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchResults } from "@/components/search-results";
import { getPublishedEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "全文搜索",
  description: "搜索非洲建材出海知识库中的公开条目，并按国别、行业、适用对象、费用和核验时间筛选。",
};

export default function SearchPage() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">知识库检索</p>
        <h1>全文搜索</h1>
        <p>搜索公开条目，并用筛选条件缩小结果范围。</p>
      </header>
      <Suspense fallback={<p role="status">正在读取搜索条件…</p>}>
        <SearchResults entries={getPublishedEntries()} />
      </Suspense>
    </main>
  );
}
