"use client";

import Link from "next/link";
import Dropdown from "react-bootstrap/Dropdown";
import Avatar from "@/components/common/Avatar";
import { useLogout } from "@/hooks/useLogout";
import type { User } from "@/types/app";
import { accountLinks } from "./menuLinks";
import styles from "./Header.module.scss";

// Menu tài khoản trên desktop (mobile dùng Offcanvas trong Header)
export default function UserMenu({ user }: { user: User }) {
  const { logout, isLoggingOut } = useLogout();

  return (
    <Dropdown align="end">
      <Dropdown.Toggle id="user-menu" variant="light" className={styles.userToggle}>
        <Avatar name={user.fullName} src={user.avatar} size={32} />
        <span className={styles.userName}>{user.fullName}</span>
      </Dropdown.Toggle>

      <Dropdown.Menu className={styles.menu}>
        <Dropdown.Header>
          <div className="fw-semibold text-body">{user.fullName}</div>
          <div className="small">{user.email}</div>
        </Dropdown.Header>
        {accountLinks(user).map((link) => (
          <Dropdown.Item key={link.href} as={Link} href={link.href}>
            <i className={`bi ${link.icon} me-2`} aria-hidden="true" />
            {link.label}
          </Dropdown.Item>
        ))}
        <Dropdown.Divider />
        <Dropdown.Item as="button" onClick={logout} disabled={isLoggingOut}>
          <i className="bi bi-box-arrow-right me-2" aria-hidden="true" />
          Đăng xuất
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  );
}
