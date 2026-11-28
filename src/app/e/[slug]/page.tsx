import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EntryCard } from "@/components/entry-card";
import { EntryBody } from "@/components/entry-body";
import { ReviewBadge } from "@/components/review-badge";
import { SourceList } from "@/components/source-list";
import { getCategories, getEntry, getPublishedEntries } from "@/lib/content";
import type { Entry } from "@/lib/types";

interface EntryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedEntries().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: EntryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();
  return { title: entry.title, description: entry.summary };
}

export default async function EntryPage({ params }: EntryPageProps) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();

  const category = getCategories().find((item) => item.id === entry.categoryId);
  const steps = entry.steps.toSorted((a, b) => a.order - b.order);
  const relatedEntries = entry.relatedIds
    .map((id) => getEntry(id))
    .filter((related): related is Entry => related !== undefined);

  return (
    <main className="page-shell entry-page">
      <article>
        <header className="entry-header">
          <p className="eyebrow">决策条目</p>
          <h1>{entry.title}</h1>
          <div className="entry-tags" aria-label="条目标签">
            {category ? <Link href={`/c/${category.slug}/`}>{category.name}</Link> : null}
            {entry.countries.map((country) => (
              <Link href={`/country/${country}/`} key={country}>
                {country}
              </Link>
            ))}
            {entry.industries.map((industry) => (
              <span key={industry}>{industry}</span>
            ))}
            {entry.audience.map((audience) => (
              <span key={audience}>{audience}</span>
            ))}
          </div>
          <ReviewBadge entry={entry} />
        </header>

        <section data-entry-section="summary" aria-labelledby="entry-summary">
          <h2 id="entry-summary">一句话结论</h2>
          <p>{entry.summary}</p>
        </section>

        <section data-entry-section="scope" aria-labelledby="entry-scope">
          <h2 id="entry-scope">适用范围</h2>
          <p>{entry.scope}</p>
          <EntryBody bodyMd={entry.bodyMd} />
        </section>

        <section data-entry-section="steps" aria-labelledby="entry-steps">
          <h2 id="entry-steps">办理流程</h2>
          <ol className="procedure-list">
            {steps.map((step) => (
              <li key={step.order}>
                <span className="step-number">第 {step.order} 步</span>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section data-entry-section="cost-duration" aria-labelledby="entry-cost">
          <h2 id="entry-cost">费用与周期</h2>
          <dl className="decision-facts">
            <div>
              <dt>费用</dt>
              <dd>{entry.cost ?? "官方来源未说明"}</dd>
            </div>
            <div>
              <dt>周期</dt>
              <dd>{entry.duration ?? "官方来源未说明"}</dd>
            </div>
          </dl>
        </section>

        <section data-entry-section="sources" aria-labelledby="entry-sources">
          <h2 id="entry-sources">官方来源</h2>
          <SourceList sources={entry.sources} />
        </section>

        <section data-entry-section="pitfalls" aria-labelledby="entry-pitfalls">
          <h2 id="entry-pitfalls">常见坑</h2>
          <ul className="pitfall-list">
            {entry.pitfalls.map((pitfall) => (
              <li key={pitfall}>{pitfall}</li>
            ))}
          </ul>
        </section>

        <section data-entry-section="related" aria-labelledby="entry-related">
          <h2 id="entry-related">关联条目</h2>
          {relatedEntries.length > 0 ? (
            relatedEntries.map((related) => <EntryCard entry={related} key={related.slug} />)
          ) : (
            <p>暂无关联条目。</p>
          )}
        </section>

        <footer className="entry-correction">
          <Link className="button-link" href={`/submit/?type=correction&entry=${slug}`}>
            发现错误？提交纠错
          </Link>
        </footer>
      </article>
    </main>
  );
}
