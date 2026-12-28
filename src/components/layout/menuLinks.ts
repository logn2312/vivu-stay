import type { User } from "@/types/app";

export interface MenuLink {
  href: string;
  label: string;
  icon: string; // lớp bootstrap-icons
}

// Hai link luôn có trên header (bấm khi chưa đăng nhập thì trang đó sẽ đưa sang /login)
export const mainLinks: MenuLink[] = [
  { href: "/trips", label: "Chuyến đi", icon: "bi-suitcase-lg" },
  { href: "/wishlist", label: "Yêu thích", icon: "bi-heart" },
];

// Menu tài khoản: dùng chung cho dropdown trên desktop và Offcanvas trên mobile
export function accountLinks(user: User): MenuLink[] {
  const links: MenuLink[] = [...mainLinks, { href: "/account", label: "Tài khoản", icon: "bi-person" }];
  if (user.role === "ADMIN") links.push({ href: "/admin", label: "Quản trị", icon: "bi-speedometer2" });
  return links;
}
