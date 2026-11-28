import type { Metadata } from "next";
import { ProviderDirectory } from "@/components/provider-directory";
import { getProviders } from "@/lib/content";

export const metadata: Metadata = {
  title: "服务商目录",
  description: "按国家与服务筛选公开服务商，并横向比对最多三家服务商的公开信息。",
};

export default function ProvidersPage() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">公开信息 · 横向比对</p>
        <h1>服务商目录</h1>
        <p>
          按国家和服务筛选，最多选择三家进行比对。赞助标识不构成对服务质量的推荐或担保，合作前请自行核验。
        </p>
      </header>
      <ProviderDirectory providers={getProviders()} />
    </main>
  );
}
