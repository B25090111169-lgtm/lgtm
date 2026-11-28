import Link from "next/link";
import { EntryCard } from "@/components/entry-card";
import { SearchBox } from "@/components/search-box";
import {
  getCategories,
  getChangeLogs,
  getEntry,
  getPaths,
  getPublishedEntries,
} from "@/lib/content";

const changeTypeLabels = {
  created: "新增",
  updated: "更新",
  verified: "复核",
  expired: "失效",
} as const;

export default function Home() {
  const categories = getCategories();
  const paths = getPaths();
  const today = new Date().toISOString().slice(0, 10);
  const todayTime = Date.parse(`${today}T00:00:00Z`);
  const cutoffTime = todayTime - 7 * 86_400_000;
  const recentChanges = getChangeLogs().filter((change) => {
    const changeTime = Date.parse(`${change.date}T00:00:00Z`);
    return changeTime >= cutoffTime && changeTime <= todayTime;
  });
  const latestEntries = getPublishedEntries()
    .toSorted(
      (a, b) => b.lastVerified.localeCompare(a.lastVerified) || a.slug.localeCompare(b.slug),
    )
    .slice(0, 5);

  return (
    <main className="page-shell">
      <section className="home-hero min-h-[33svh]" aria-labelledby="home-title">
        <p className="eyebrow">以官方来源为依据的决策参考</p>
        <h1 id="home-title">非洲建材出海决策知识库</h1>
        <p className="home-hero__intro">
          查询非洲建材准入、清关与合规要求；每项结论均保留原文出处、适用范围和核验日期。
        </p>
        <SearchBox />
      </section>

      <section className="home-section" aria-labelledby="category-title">
        <div className="section-heading">
          <p className="eyebrow">按事项浏览</p>
          <h2 id="category-title">分类目录</h2>
        </div>
        <ul className="category-index">
          {categories.map((category) => (
            <li key={category.id}>
              <Link href={`/c/${category.slug}/`}>{category.name}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" data-home-paths aria-labelledby="path-title">
        <div className="section-heading">
          <p className="eyebrow">按办理顺序浏览</p>
          <h2 id="path-title">精选路径</h2>
        </div>
        <div className="path-index">
          {paths.map((path) => (
            <article key={path.slug}>
              <h3>
                <Link href={`/p/${path.slug}/`}>{path.title}</Link>
              </h3>
              <p>{path.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-section" data-home-changes aria-labelledby="changes-title">
        <div className="section-heading">
          <p className="eyebrow">内容更新记录</p>
          <h2 id="changes-title">近 7 天政策变更</h2>
        </div>
        {recentChanges.length > 0 ? (
          <ol className="change-list">
            {recentChanges.map((change) => {
              const entry = getEntry(change.entryId);
              if (!entry) return null;
              return (
                <li key={`${change.date}-${change.entryId}-${change.changeType}`}>
                  <div className="change-list__meta">
                    <time dateTime={change.date}>{change.date}</time>
                    <span>{changeTypeLabels[change.changeType]}</span>
                  </div>
                  <div>
                    <h3>
                      <Link href={`/e/${entry.slug}/`}>{entry.title}</Link>
                    </h3>
                    <p>{change.after}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <p>近 7 天没有已记录的内容变更。</p>
        )}
      </section>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="section-heading">
          <p className="eyebrow">按核验日期排序</p>
          <h2 id="latest-title">最新核验条目</h2>
        </div>
        <div className="verification-register" data-home-latest>
          <div className="verification-register__header" aria-hidden="true">
            <span>事项与摘要</span>
            <span>国别</span>
            <span>分类</span>
            <span>行业</span>
            <span>核验日期</span>
            <span>状态</span>
          </div>
          {latestEntries.map((entry) => (
            <EntryCard entry={entry} key={entry.slug} />
          ))}
        </div>
      </section>
    </main>
  );
}
