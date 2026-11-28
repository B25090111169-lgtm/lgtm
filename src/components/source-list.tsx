import type { Source } from "@/lib/types";

interface SourceListProps {
  sources: Source[];
}

export function SourceList({ sources }: SourceListProps) {
  return (
    <ol className="source-list">
      {sources.map((source, index) => (
        <li key={`${source.url}-${source.title}-${index}`}>
          <div className="source-list__heading">
            <div>
              <p className="source-list__publisher">{source.publisher}</p>
              <a href={source.url} target="_blank" rel="noreferrer">
                {source.title}
                <span className="visually-hidden">（在新标签页打开原文）</span>
              </a>
            </div>
            {source.publishedAt ? (
              <time className="metadata" dateTime={source.publishedAt}>
                {source.publishedAt}
              </time>
            ) : (
              <span className="metadata">发布日期未注明</span>
            )}
          </div>
          <blockquote>
            <span className="source-list__quote-label">原文引用</span>
            <p>{source.quote}</p>
          </blockquote>
        </li>
      ))}
    </ol>
  );
}
