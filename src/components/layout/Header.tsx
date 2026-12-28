"use client";

import Link from "next/link";
import { useState } from "react";
import Offcanvas from "react-bootstrap/Offcanvas";
import Avatar from "@/components/common/Avatar";
import { useAuth } from "@/hooks/useAuth";
import { useLogout } from "@/hooks/useLogout";
import AuthLink from "./AuthLink";
import Logo from "./Logo";
import { accountLinks, mainLinks } from "./menuLinks";
import UserMenu from "./UserMenu";
import styles from "./Header.module.scss";

export default function Header() {
  const { user, isChecking } = useAuth();
  const { logout, isLoggingOut } = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  // Server không biết ai đang đăng nhập nên lúc đầu luôn là "checking":
  // giữ một khoảng trống cùng kích thước để header không bị nhảy khi biết kết quả
  const authArea = isChecking ? (
    <span className={styles.placeholder} aria-hidden="true" />
  ) : user ? (
    <UserMenu user={user} />
  ) : (
    <>
      <AuthLink href="/register" className="btn btn-outline-dark">
        Đăng ký
      </AuthLink>
      <AuthLink href="/login" className="btn btn-dark">
        Đăng nhập
      </AuthLink>
    </>
  );

  return (
    <header className={styles.header}>
      <a href="#noi-dung" className="visually-hidden-focusable">
        Bỏ qua đến nội dung chính
      </a>
      <div className="container d-flex align-items-center gap-3">
        <Logo />

        <nav aria-label="Chính" className="ms-auto d-none d-lg-flex align-items-center gap-2">
          <div className={styles.pillNav}>
            {mainLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </div>
          {authArea}
        </nav>

        <button
          type="button"
          className={`d-lg-none ms-auto ${styles.menuButton}`}
          aria-label="Mở menu"
          aria-controls="menu-di-dong"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <i className="bi bi-list" aria-hidden="true" />
        </button>
      </div>

      <Offcanvas id="menu-di-dong" show={menuOpen} onHide={closeMenu} placement="end" aria-labelledby="menu-di-dong-tieu-de">
        <Offcanvas.Header closeButton closeLabel="Đóng menu">
          <Offcanvas.Title id="menu-di-dong-tieu-de" className="fw-bold">
            Menu
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column gap-3">
          {user && (
            <div className="d-flex align-items-center gap-2">
              <Avatar name={user.fullName} src={user.avatar} size={40} />
              <div className="lh-sm">
                <div className="fw-semibold">{user.fullName}</div>
                <div className="small text-body-secondary">{user.email}</div>
              </div>
            </div>
          )}

          <nav aria-label="Menu di động" className={styles.mobileNav}>
            {(user ? accountLinks(user) : mainLinks).map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMenu}>
                <i className={`bi ${link.icon}`} aria-hidden="true" />
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto d-grid gap-2">
            {user ? (
              <button
                type="button"
                className="btn btn-outline-dark"
                disabled={isLoggingOut}
                onClick={() => {
                  closeMenu();
                  logout();
                }}
              >
                Đăng xuất
              </button>
            ) : (
              !isChecking && (
                <>
                  <AuthLink href="/login" className="btn btn-dark" onClick={closeMenu}>
                    Đăng nhập
                  </AuthLink>
                  <AuthLink href="/register" className="btn btn-outline-dark" onClick={closeMenu}>
                    Đăng ký
                  </AuthLink>
                </>
              )
            )}
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </header>
  );
}
