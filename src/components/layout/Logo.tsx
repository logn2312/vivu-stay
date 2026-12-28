import Link from "next/link";
import styles from "./Logo.module.scss";

// Biểu tượng riêng của Vivu Stay: mặt trời trên sóng biển
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`${styles.logo} ${light ? styles.light : ""}`} aria-label="Vivu Stay, về trang chủ">
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={light ? "#fff" : "#1c1c1e"} />
        <circle cx="16" cy="12.5" r="4.5" fill="#f2b84b" />
        <path d="M6 21.5c3.3-2.8 6.7-2.8 10 0s6.7 2.8 10 0" fill="none" stroke="#6f9bd0" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span>
        Vivu<span className={styles.accent}>Stay</span>
      </span>
    </Link>
  );
}
