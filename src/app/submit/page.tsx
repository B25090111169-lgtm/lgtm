import type { Metadata } from "next";
import { Suspense } from "react";
import { SubmitForm } from "@/components/submit-form";

export const metadata: Metadata = {
  title: "提交纠错或新条目",
  description: "生成结构化 GitHub Issue 草稿；由你在 GitHub 确认提交，或手动复制草稿。",
};

export default function SubmitPage() {
  return (
    <main className="page-shell">
      <header className="page-heading">
        <p className="eyebrow">公开参与</p>
        <h1>提交纠错或新条目</h1>
        <p>本站只生成 Issue 草稿，不接收令牌，不连接后端，也不会自动创建 Issue。</p>
      </header>
      <Suspense fallback={<p role="status">正在读取提交参数…</p>}>
        <SubmitForm />
      </Suspense>
    </main>
  );
}
