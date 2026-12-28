import type { BookingStatus } from "@/types/lite";
import styles from "./BookingStatusBadge.module.scss";

const STATUS: Record<BookingStatus, { label: string; className: string; icon: string }> = {
  CONFIRMED: { label: "Đã xác nhận", className: styles.ok, icon: "bi-check2" },
  CANCELLED: { label: "Đã huỷ", className: styles.cancel, icon: "bi-x" },
  CANCELLED_WITH_CHARGES: { label: "Đã huỷ (có phí)", className: styles.cancel, icon: "bi-x" },
};

// Trạng thái đơn: dùng ở trang Chuyến đi và chi tiết đơn (sau này cả Admin)
export default function BookingStatusBadge({ status, className }: { status: BookingStatus; className?: string }) {
  const s = STATUS[status] ?? { label: status, className: "", icon: "" };
  return (
    <span className={`${styles.badge} ${s.className} ${className ?? ""}`}>
      {s.icon && <i className={`bi ${s.icon} me-1`} aria-hidden="true" />}
      {s.label}
    </span>
  );
}
