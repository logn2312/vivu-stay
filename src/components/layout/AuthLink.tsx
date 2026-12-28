"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, type ComponentProps } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: "/login" | "/register" };

// Link tới /login hoặc /register, gắn ?next=<trang đang xem> để đăng nhập xong quay lại.
// Đang ở /login mà bấm sang /register thì giữ nguyên ?next= cũ.
function LinkWithNext({ href, ...props }: Props) {
  const pathname = usePathname();
  const params = useSearchParams();
  const onAuthPage = pathname === "/login" || pathname === "/register";
  const search = params.toString();
  const next = onAuthPage ? params.get("next") : pathname + (search ? `?${search}` : "");

  const target = next && next !== "/" ? `${href}?next=${encodeURIComponent(next)}` : href;
  return <Link href={target} {...props} />;
}

// Đọc URL thì phải nằm trong Suspense (Next prerender trước phần còn lại của trang).
// Trong lúc chờ, hiện link thường không có ?next=.
export default function AuthLink(props: Props) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <LinkWithNext {...props} />
    </Suspense>
  );
}
