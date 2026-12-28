"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { mainLinks } from "./menuLinks";

function Links({ pathname }: { pathname?: string }) {
  return mainLinks.map((link) => {
    const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
    return (
      // aria-current: trình đọc màn hình đọc "trang hiện tại"; CSS dựa vào thuộc tính này để tô đậm
      <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}>
        {link.label}
      </Link>
    );
  });
}

function ActiveLinks() {
  return <Links pathname={usePathname()} />;
}

// Trên route động (/hotels/[id]) lúc prerender chưa biết đường dẫn: Next 16 bắt usePathname nằm trong Suspense.
// Khung dựng sẵn hiện các link chưa tô đậm, trình duyệt chạy xong thì tô đúng mục
export default function NavPills() {
  return (
    <Suspense fallback={<Links />}>
      <ActiveLinks />
    </Suspense>
  );
}
