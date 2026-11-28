import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EntryFilters } from "@/components/entry-filters";
import { getCategories, getPublishedEntries } from "@/lib/content";
import { filterEntries } from "@/lib/filter";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategories().find((item) => item.slug === slug);
  if (!category) notFound();
  return {
    title: category.name,
    description: `浏览非洲建材出海知识库中“${category.name}”分类的公开条目。`,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategories().find((item) => item.slug === slug);
  if (!category) notFound();

  const today = new Date().toISOString().slice(0, 10);
  const categoryEntries = filterEntries(
    getPublishedEntries().filter((entry) => entry.categoryId === category.id),
    { today },
  );

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">分类目录</p>
        <h1>{category.name}</h1>
        <p>按国别、行业、适用对象、费用类型和核验时间缩小范围。</p>
      </header>
      <Suspense fallback={<p>正在读取筛选条件…</p>}>
        <EntryFilters entries={categoryEntries} categorySlug={category.slug} today={today} />
      </Suspense>
    </main>
  );
}
