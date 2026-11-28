import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page-shell not-found-page">
      <p className="eyebrow">404</p>
      <h1>页面未找到</h1>
      <p>该地址没有对应的公开内容，可能已变更或尚未发布。</p>
      <Link className="button-link" href="/">
        返回首页
      </Link>
    </main>
  );
}
