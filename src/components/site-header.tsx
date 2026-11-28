import Link from "next/link";

const navigation = [
  { href: "/", label: "首页" },
  { href: "/country/NG/", label: "国别内容" },
  { href: "/p/nigeria-building-materials-import/", label: "路径" },
  { href: "/providers/", label: "服务商" },
  { href: "/about/", label: "关于" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link className="site-header__brand" href="/">
          非洲建材出海决策知识库
        </Link>
        <nav className="site-header__nav" aria-label="主导航">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
