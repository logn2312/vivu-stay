"use client";

import Link from "next/link";
import { use, useEffect } from "react";
import { browser } from "react-dom";
import Avatar from "@/components/common/Avatar";
import Skeleton from "@/components/common/Skeleton";
import { useLogout } from "@/hooks/useLogout";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import AvatarCard from "./AvatarCard";
import PasswordForm from "./PasswordForm";
import ProfileForm from "./ProfileForm";
import styles from "./Account.module.scss";

const NAV = [
  { href: "#ho-so", label: "Hồ sơ", icon: "bi-person" },
  { href: "#doi-mat-khau", label: "Đổi mật khẩu", icon: "bi-lock" },
  { href: "/trips", label: "Chuyến đi", icon: "bi-calendar3" },
  { href: "/wishlist", label: "Yêu thích", icon: "bi-heart" },
];

// /account: hồ sơ, ảnh đại diện, đổi mật khẩu (mục 7.8 báo cáo, wireframe 09).
// Desktop: menu bên trái + các khối bên phải; mobile: thẻ tên ở trên, hai nút nhảy tới Hồ sơ / Mật khẩu
export default function AccountView() {
  use(browser("Tài khoản cần phiên đăng nhập trong localStorage"));
  const { ready, user } = useRequireAuth();
  const { logout, isLoggingOut } = useLogout();

  useEffect(() => {
    document.title = "Tài khoản | Vivu Stay";
  }, []);

  if (!ready || !user) return <AccountSkeleton />;

  return (
    <div className="container py-4 py-lg-5">
      <h1 className={styles.title}>Tài khoản</h1>
      <div className={styles.layout}>
        <aside className={`${styles.card} ${styles.sidebar}`} aria-label="Tài khoản của bạn">
          <div className={styles.identity}>
            <Avatar name={user.fullName} src={user.avatar} size={72} />
            <div>
              <strong className={styles.name}>{user.fullName}</strong>
              <span className={styles.email}>{user.email}</span>
            </div>
          </div>
          <nav aria-label="Mục tài khoản" className={styles.nav}>
            <ul>
              {NAV.map((item) => (
                <li key={item.href}>
                  {item.href.startsWith("#") ? (
                    <a href={item.href}>
                      <i className={`bi ${item.icon}`} aria-hidden="true" />
                      {item.label}
                    </a>
                  ) : (
                    <Link href={item.href}>
                      <i className={`bi ${item.icon}`} aria-hidden="true" />
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <button type="button" className={styles.logout} onClick={logout} disabled={isLoggingOut}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            Đăng xuất
          </button>
        </aside>

        {/* Mobile: hai nút nhảy tới khối, như wireframe iPhone */}
        <nav aria-label="Đi tới" className={styles.jump}>
          <a href="#ho-so">Hồ sơ</a>
          <a href="#doi-mat-khau">Mật khẩu</a>
        </nav>

        <div className={styles.main}>
          <AvatarCard user={user} />
          {/* key: đổi tài khoản thì form dựng lại với dữ liệu của người mới */}
          <ProfileForm key={user.id} user={user} />
          <PasswordForm />
          <button type="button" className={`${styles.logout} ${styles.mobileLogout}`} onClick={logout} disabled={isLoggingOut}>
            <i className="bi bi-box-arrow-right" aria-hidden="true" />
            Đăng xuất
          </button>
        </div>
      </div>
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="container py-4 py-lg-5" aria-busy="true">
      <p className="visually-hidden" role="status">
        Đang tải tài khoản…
      </p>
      <Skeleton height={40} width="30%" className="mb-4" />
      <div className={styles.layout}>
        <div className={styles.card}>
          <Skeleton height={200} />
        </div>
        <div className={styles.main}>
          <div className={styles.card}>
            <Skeleton height={96} />
          </div>
          <div className={styles.card}>
            <Skeleton height={240} />
          </div>
        </div>
      </div>
    </div>
  );
}
