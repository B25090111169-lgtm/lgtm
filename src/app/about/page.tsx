import type { Metadata } from "next";
import { getChangeLogs, getPublishedEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "关于本知识库",
  description: "了解非洲建材出海决策知识库的非官方定位、维护目的与内容规模。",
};

export default function AboutPage() {
  const entries = getPublishedEntries();
  const sourceCount = entries.reduce((total, entry) => total + entry.sources.length, 0);
  const changes = getChangeLogs();

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">透明维护</p>
        <h1>关于本知识库</h1>
        <p>以可核查的公开资料，辅助理解非洲建材准入、清关与合规事项。</p>
      </header>

      <section className="trust-section" aria-labelledby="about-position">
        <h2 id="about-position">非官方定位</h2>
        <p>
          本站是非官方的决策参考知识库，不隶属于也不代表任何政府、监管机构、标准机构、认证机构或服务商。内容不构成法律、税务或清关意见；采取行动前，请向对应主管机构核验最新要求。
        </p>
      </section>

      <section className="trust-section" aria-labelledby="about-maintenance">
        <h2 id="about-maintenance">维护目的</h2>
        <p>
          维护目的是整理公开的一手资料，保留原文引用、适用范围、核验日期和更新记录，并通过公开草稿流程接收纠错与新条目建议。提交草稿不会自动成为 Issue，也不会自动修改本站内容。
        </p>
      </section>

      <section className="trust-section" aria-labelledby="about-scope">
        <h2 id="about-scope">当前内容记录</h2>
        <dl className="decision-facts trust-facts">
          <div>
            <dt>公开条目</dt>
            <dd data-about-entry-count>{entries.length}</dd>
          </div>
          <div>
            <dt>来源记录</dt>
            <dd>{sourceCount}</dd>
          </div>
          <div>
            <dt>更新记录</dt>
            <dd>{changes.length}</dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
