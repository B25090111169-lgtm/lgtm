import Link from "next/link";

const links = [
  { href: "/sources/", label: "来源规则" },
  { href: "/changelog/", label: "更新日志" },
  { href: "/submit/", label: "提交" },
];

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p>非官方决策参考；关键结论请对照原始来源核验。</p>
        <nav aria-label="信任与参与">
          {links.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
