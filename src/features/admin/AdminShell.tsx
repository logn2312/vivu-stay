"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import Offcanvas from "react-bootstrap/Offcanvas";
import Avatar from "@/components/common/Avatar";
import Skeleton from "@/components/common/Skeleton";
import Logo from "@/components/layout/Logo";
import { useLogout } from "@/hooks/useLogout";
import AdminNav from "./AdminNav";
import { useAdminAccess } from "./useAdminAccess";
import styles from "./Admin.module.scss";

// Tài khoản đang dùng: chỉ biết được trên trình duyệt, nên có Suspense riêng
function NavAccount() {
  const { ready, user } = useAdminAccess();
  if (!ready || !user) return <Skeleton height={36} />;
  return (
    <div className={styles.navUser}>
      <Avatar name={user.fullName} src={user.avatar} size={36} />
      <div className="lh-sm text-truncate">
        <div className="fw-semibold text-truncate">{user.fullName}</div>
        <div className="small text-body-secondary text-truncate">{user.email}</div>
      </div>
    </div>
  );
}

// Phần cuối menu: tài khoản đang dùng, về trang khách, đăng xuất
function NavFooter({ onNavigate }: { onNavigate?: () => void }) {
  const { logout, isLoggingOut } = useLogout();
  return (
    <div className={styles.navFooter}>
      <Suspense fallback={<Skeleton height={36} />}>
        <NavAccount />
      </Suspense>
      <Link href="/" className={styles.navLink} onClick={onNavigate}>
        <i className="bi bi-house" aria-hidden="true" />
        Về trang khách
      </Link>
      <button
        type="button"
        className={styles.navLogout}
        disabled={isLoggingOut}
        onClick={() => {
          onNavigate?.();
          logout();
        }}
      >
        <i className="bi bi-box-arrow-right" aria-hidden="true" />
        Đăng xuất
      </button>
    </div>
  );
}

// Layout /admin/* (mục 7.10 báo cáo): khung riêng, menu trái trên desktop, menu trượt trên mobile.
// Khung không cần phiên đăng nhập nên prerender được; phần cần phiên (tài khoản, nội dung) dùng useAdminAccess
export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className={styles.shell}>
      <a href="#noi-dung" className="visually-hidden-focusable">
        Bỏ qua đến nội dung chính
      </a>

      {/* Desktop: cột trái cố định */}
      <aside className={styles.sidebar} aria-label="Menu quản trị">
        <Logo />
        <p className={styles.navTitle}>Quản trị</p>
        <nav aria-label="Quản trị">
          <AdminNav />
        </nav>
        <NavFooter />
      </aside>

      {/* Mobile: thanh trên cùng + menu trượt */}
      <header className={styles.topbar}>
        <Logo />
        <span className={styles.topbarBadge}>Quản trị</span>
        <button
          type="button"
          className={styles.menuButton}
          aria-label="Mở menu quản trị"
          aria-controls="menu-quan-tri"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <i className="bi bi-list" aria-hidden="true" />
        </button>
      </header>
      <Offcanvas id="menu-quan-tri" show={menuOpen} onHide={closeMenu} placement="start" aria-labelledby="menu-quan-tri-tieu-de">
        <Offcanvas.Header closeButton closeLabel="Đóng menu">
          <Offcanvas.Title id="menu-quan-tri-tieu-de" className="fw-bold">
            Quản trị
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column">
          <nav aria-label="Quản trị (di động)">
            <AdminNav onNavigate={closeMenu} />
          </nav>
          <NavFooter onNavigate={closeMenu} />
        </Offcanvas.Body>
      </Offcanvas>

      <main id="noi-dung" className={styles.content}>
        {children}
      </main>
    </div>
  );
}
