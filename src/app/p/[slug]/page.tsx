import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewBadge } from "@/components/review-badge";
import { getEntry, getPaths } from "@/lib/content";

interface PathPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getPaths().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PathPageProps): Promise<Metadata> {
  const { slug } = await params;
  const path = getPaths().find((item) => item.slug === slug);
  if (!path) notFound();
  return { title: path.title, description: path.summary };
}

export default async function PathPage({ params }: PathPageProps) {
  const { slug } = await params;
  const path = getPaths().find((item) => item.slug === slug);
  if (!path) notFound();
  const steps = path.steps.toSorted((a, b) => a.order - b.order);

  return (
    <main className="page-shell path-page">
      <header className="page-heading">
        <p className="eyebrow">办理路径</p>
        <h1>{path.title}</h1>
        <p>{path.summary}</p>
      </header>
      <ol className="path-steps">
        {steps.map((step) => {
          const entry = getEntry(step.entryId);
          if (!entry) throw new Error(`路径 ${path.slug} 缺少公开条目 ${step.entryId}`);
          return (
            <li data-path-step key={step.order}>
              <article>
                <span className="step-number">第 {step.order} 步</span>
                <h2>
                  <Link href={`/e/${entry.slug}/`}>{entry.title}</Link>
                </h2>
                <p>{step.note}</p>
                <ReviewBadge entry={entry} />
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
              </article>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
