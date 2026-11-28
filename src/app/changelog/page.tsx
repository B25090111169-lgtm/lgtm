import type { Metadata } from "next";
import Link from "next/link";
import { getChangeLogs, getEntry } from "@/lib/content";

export const metadata: Metadata = {
  title: "更新日志",
  description: "按日期倒序查看条目变更前后的说明、编辑者与对应条目链接。",
};

const changeTypeLabels = {
  created: "新增",
  updated: "更新",
  verified: "复核",
  expired: "失效",
} as const;

export default function ChangelogPage() {
  const changes = getChangeLogs();

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">可追溯变更</p>
        <h1>更新日志</h1>
        <p>所有记录来自当前更新数据，按日期倒序排列。</p>
      </header>

      <section className="trust-section" aria-label="条目更新记录">
        <ol className="change-list changelog-list">
          {changes.map((change) => {
            const entry = getEntry(change.entryId);
            const identity = `${change.date}-${change.entryId}-${change.changeType}`;
            return (
              <li data-changelog-entry={identity} key={identity}>
                <div className="change-list__meta">
                  <time dateTime={change.date}>{change.date}</time>
                  <span>{changeTypeLabels[change.changeType]}</span>
                </div>
                <div>
                  <h2>
                    <Link href={`/e/${change.entryId}/`}>
                      {entry?.title ?? change.entryId}
                    </Link>
                  </h2>
                  <dl className="change-details">
                    <div>
                      <dt>变更前</dt>
                      <dd>{change.before ?? "无（首次发布）"}</dd>
                    </div>
                    <div>
                      <dt>变更后</dt>
                      <dd>{change.after}</dd>
                    </div>
                    <div>
                      <dt>编辑者</dt>
                      <dd>{change.editor}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
