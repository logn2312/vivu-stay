"use client";

import { useId } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { addDays, formatDate, isValidISODate, MAX_NIGHTS, nightsBetween, todayISO } from "@/lib/date";
import styles from "./SearchBar.module.scss";

interface Props {
  checkin: string;
  checkout: string;
  onChange: (dates: { checkin: string; checkout: string }) => void;
  error?: string;
  errorId: string;
}

// Ô Nhận phòng — Trả phòng. Bấm mở bảng có hai ô chọn ngày của trình duyệt (bàn phím, trình đọc màn hình dùng được sẵn).
// min/max chặn ngay trên lịch: không chọn được ngày đã qua, trả phòng tối đa 30 đêm sau ngày nhận.
// Component chỉ render trên trình duyệt (SearchBar dùng use(browser())), nên gọi todayISO() lúc render được.
export default function DateRangeField({ checkin, checkout, onChange, error, errorId }: Props) {
  const id = useId();
  const today = todayISO();
  const nights = isValidISODate(checkin) && isValidISODate(checkout) ? nightsBetween(checkin, checkout) : 0;

  function changeCheckin(value: string) {
    if (!isValidISODate(value)) return;
    // Giữ nguyên số đêm khi dời ngày nhận phòng
    const keep = nights >= 1 && nights <= MAX_NIGHTS ? nights : 1;
    onChange({ checkin: value, checkout: addDays(value, keep) });
  }

  return (
    <Dropdown className={`${styles.segment} ${styles.dates}`} autoClose="outside">
      <i className={`bi bi-calendar3 ${styles.segmentIcon}`} aria-hidden="true" />
      <Dropdown.Toggle
        as="button"
        type="button"
        className={styles.segmentToggle}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
      >
        <span className={styles.segmentLabel}>Nhận phòng — Trả phòng</span>
        <span className={styles.segmentValue}>
          {formatDate(checkin)} — {formatDate(checkout)}
          {nights > 0 && <span className={styles.segmentHint}> · {nights} đêm</span>}
        </span>
      </Dropdown.Toggle>

      <Dropdown.Menu className={styles.panel}>
        <div className="row g-3">
          <div className="col-sm-6">
            <label htmlFor={`${id}-in`} className="form-label fw-semibold small">
              Nhận phòng
            </label>
            <input id={`${id}-in`} type="date" className="form-control" min={today} value={checkin} onChange={(e) => changeCheckin(e.target.value)} />
          </div>
          <div className="col-sm-6">
            <label htmlFor={`${id}-out`} className="form-label fw-semibold small">
              Trả phòng
            </label>
            <input
              id={`${id}-out`}
              type="date"
              className="form-control"
              min={addDays(checkin, 1)}
              max={addDays(checkin, MAX_NIGHTS)}
              value={checkout}
              onChange={(e) => isValidISODate(e.target.value) && onChange({ checkin, checkout: e.target.value })}
            />
          </div>
        </div>
        <p className="small text-body-secondary mt-2 mb-0">Tối đa {MAX_NIGHTS} đêm cho một lần đặt.</p>
      </Dropdown.Menu>
    </Dropdown>
  );
}
