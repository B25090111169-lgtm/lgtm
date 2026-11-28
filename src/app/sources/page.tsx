import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "来源与引文规则",
  description: "查看一手来源优先、原文引用、空值表达规则及当前条目的实际来源记录。",
};

export default function SourcesPage() {
  const entries = getPublishedEntries();
  const sources = entries.flatMap((entry) =>
    entry.sources.map((source) => ({ entry, source })),
  );

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">证据与边界</p>
        <h1>来源与引文规则</h1>
        <p>结论应能回到原始出处；来源没有说明的事项保持未知，不作补全或猜测。</p>
      </header>

      <section className="trust-section" aria-labelledby="source-priority">
        <h2 id="source-priority">一手来源优先</h2>
        <p>
          优先采用监管机构、标准机构、海关及其他主管机构发布的法规、公告、指南和办理说明。认证机构或服务商材料用于补充其受授权范围内的操作细节，不替代主管机构原文。
        </p>
      </section>

      <section className="trust-section" aria-labelledby="source-quotes">
        <h2 id="source-quotes">引文与 null 规则</h2>
        <ul className="rule-list">
          <li>每条来源记录保留发布方、标题、链接和原文引用，便于核对结论的上下文。</li>
          <li>引文只支持其明确表达的结论；发布日期缺失时显示“发布日期未注明”。</li>
          <li>
            内容数据中的 <code>null</code> 表示来源未明确说明。费用或周期为空时显示“官方来源未说明”，不能据此推断为免费、即时或没有要求。
          </li>
        </ul>
      </section>

      <section className="trust-section" aria-labelledby="source-register">
        <h2 id="source-register">当前来源记录</h2>
        <p>以下 {sources.length} 条记录直接来自当前公开条目。</p>
        <ol className="source-list">
          {sources.map(({ entry, source }, sourceIndex) => (
            <li
              data-source-record
              key={`${entry.slug}-${source.url}-${source.title}-${sourceIndex}`}
            >
              <p className="source-list__publisher">{source.publisher}</p>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.title}
                <span className="visually-hidden">（在新标签页打开原文）</span>
              </a>
              <p>
                关联条目：<Link href={`/e/${entry.slug}/`}>{entry.title}</Link>
              </p>
              {source.publishedAt ? (
                <time className="metadata" dateTime={source.publishedAt}>
                  {source.publishedAt}
                </time>
              ) : (
                <span className="metadata">发布日期未注明</span>
              )}
              <blockquote>
                <span className="source-list__quote-label">原文引用</span>
                <p>{source.quote}</p>
              </blockquote>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
