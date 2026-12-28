"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Admin.module.scss";

interface AdminLink {
  href: string;
  label: string;
  icon: string; // lớp bootstrap-icons
  ready: boolean; // false: trang làm ở thẻ "Admin (2)", hiện "Sắp có" thay vì link hỏng
}

// Thứ tự như wireframe 13 (mục 7.10 báo cáo)
export const ADMIN_LINKS: AdminLink[] = [
  { href: "/admin", label: "Dashboard", icon: "bi-grid", ready: false },
  { href: "/admin/users", label: "Người dùng", icon: "bi-people", ready: true },
  { href: "/admin/bookings", label: "Đơn đặt phòng", icon: "bi-calendar3", ready: false },
  { href: "/admin/reviews", label: "Đánh giá", icon: "bi-chat-square-text", ready: false },
  { href: "/admin/destinations", label: "Điểm đến nổi bật", icon: "bi-geo-alt", ready: true },
];

// Menu quản trị: dùng chung cho cột trái (desktop) và Offcanvas (mobile)
export default function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <ul className={styles.navList}>
      {ADMIN_LINKS.map((link) => {
        const active = pathname === link.href || (link.href !== "/admin" && pathname.startsWith(`${link.href}/`));
        return (
          <li key={link.href}>
            {link.ready ? (
              <Link
                href={link.href}
                className={active ? styles.navActive : styles.navLink}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
              >
                <i className={`bi ${link.icon}`} aria-hidden="true" />
                {link.label}
              </Link>
            ) : (
              <span className={styles.navSoon} aria-disabled="true">
                <i className={`bi ${link.icon}`} aria-hidden="true" />
                {link.label}
                <span className={styles.soonBadge}>Sắp có</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
