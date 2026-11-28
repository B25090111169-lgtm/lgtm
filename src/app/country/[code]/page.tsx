import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/empty-state";
import { EntryCard } from "@/components/entry-card";
import { getPublishedEntries } from "@/lib/content";

interface CountryPageProps {
  params: Promise<{ code: string }>;
}

const countryNames: Record<string, string> = {
  GH: "加纳",
  KE: "肯尼亚",
  NG: "尼日利亚",
  TZ: "坦桑尼亚",
  UG: "乌干达",
};

const countrySections = [
  {
    id: "access",
    title: "准入认证",
    categoryIds: ["import-market-access", "product-certification", "labelling-and-packaging", "quality-inspection"],
    industryMarkers: ["准入", "认证", "检验", "标签"],
  },
  {
    id: "tax",
    title: "税务关务",
    categoryIds: ["customs-clearance", "duties-and-taxes", "value-added-tax", "rules-of-origin"],
    industryMarkers: ["税务", "关务", "清关", "关税", "原产地"],
  },
  {
    id: "logistics",
    title: "物流仓储",
    categoryIds: ["logistics-and-transport", "warehousing"],
    industryMarkers: ["物流", "运输", "仓储"],
  },
  {
    id: "payment",
    title: "支付回流",
    categoryIds: ["payment-settlement", "foreign-exchange-repatriation"],
    industryMarkers: ["支付", "结算", "外汇", "回流"],
  },
] as const;

export const dynamicParams = false;

export function generateStaticParams() {
  const codes = new Set(getPublishedEntries().flatMap((entry) => entry.countries));
  return [...codes].sort().map((code) => ({ code }));
}

export async function generateMetadata({ params }: CountryPageProps): Promise<Metadata> {
  const { code } = await params;
  const exists = getPublishedEntries().some((entry) => entry.countries.includes(code));
  if (!exists) notFound();
  const countryName = countryNames[code] ?? code;
  return {
    title: `${countryName}建材出海决策参考`,
    description: `按准入认证、税务关务、物流仓储和支付回流浏览${countryName}相关公开条目。`,
  };
}

export default async function CountryPage({ params }: CountryPageProps) {
  const { code } = await params;
  const entries = getPublishedEntries().filter((entry) => entry.countries.includes(code));
  if (entries.length === 0) notFound();

  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">国别内容 · {code}</p>
        <h1>{countryNames[code] ?? code}建材出海决策参考</h1>
        <p>内容按四个办理主题归组；没有公开依据的主题保留明确空状态。</p>
      </header>
      {countrySections.map((section) => {
        const sectionEntries = entries.filter(
          (entry) =>
            section.categoryIds.includes(entry.categoryId as never) ||
            entry.industries.some((industry) =>
              section.industryMarkers.some((marker) => industry.includes(marker)),
            ),
        );
        return (
          <section
            className="country-section"
            data-country-section={section.id}
            aria-labelledby={`country-${section.id}`}
            key={section.id}
          >
            <h2 id={`country-${section.id}`}>{section.title}</h2>
            {sectionEntries.length > 0 ? (
              sectionEntries.map((entry) => <EntryCard entry={entry} key={entry.slug} />)
            ) : (
              <EmptyState />
            )}
          </section>
        );
      })}
    </main>
  );
}
