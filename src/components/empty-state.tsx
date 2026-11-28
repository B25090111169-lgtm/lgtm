import Link from "next/link";

interface EmptyStateProps {
  clearHref?: string;
}

export function EmptyState({ clearHref }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <h2>没有找到匹配内容</h2>
      <p>{clearHref ? "可清除筛选条件后重新查看。" : "可返回首页继续浏览已核验内容。"}</p>
      {clearHref ? (
        <Link className="button-link" href={clearHref}>
          清除筛选
        </Link>
      ) : (
        <Link className="button-link" href="/">
          返回首页
        </Link>
      )}
    </section>
  );
}
