"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Admin.module.scss";

export interface ToolbarFilter {
  id: string;
  label: string; // tên cho trình đọc màn hình, ví dụ "Lọc theo vai trò"
  value: string; // "" = tất cả
  options: { value: string; label: string }[]; // phần tử đầu là "Tất cả" với value ""
  onChange: (value: string) => void;
}

interface AdminToolbarProps {
  title: string;
  subtitle?: string; // "128 tài khoản"
  addLabel?: string;
  onAdd?: () => void;
  search?: {
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
  };
  filters?: ToolbarFilter[];
}

const SEARCH_DELAY = 300;

// Ô tìm kiếm: gõ xong 300 ms mới báo lên (không lọc lại sau từng chữ). Hẹn giờ trong hàm xử lý sự kiện
// thay vì useEffect theo giá trị đã debounce: URL bị xoá từ bên ngoài ("Xoá bộ lọc") không bị ghi đè bằng chữ cũ
function SearchBox({ value, placeholder, onChange }: NonNullable<AdminToolbarProps["search"]>) {
  const [text, setText] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Giá trị bên ngoài đổi (bấm Xoá bộ lọc, Quay lại): hiện theo. Cách "chỉnh state trong lúc render" của React
  if (value !== prevValue) {
    setPrevValue(value);
    setText(value);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className={styles.search}>
      <i className="bi bi-search" aria-hidden="true" />
      <input
        type="search"
        className="form-control"
        placeholder={placeholder}
        aria-label={placeholder}
        value={text}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onChange(next.trim()), SEARCH_DELAY);
        }}
      />
    </div>
  );
}

// Đầu trang quản lý dùng chung: tiêu đề + nút thêm, dưới là ô tìm kiếm và các bộ lọc (wireframe 13)
export default function AdminToolbar({ title, subtitle, addLabel, onAdd, search, filters = [] }: AdminToolbarProps) {
  return (
    <>
      <div className={styles.pageHead}>
        <div>
          <h1 className={styles.pageTitle}>{title}</h1>
          {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
        </div>
        {addLabel && onAdd && (
          <button type="button" className={`btn btn-dark ${styles.addButton}`} onClick={onAdd}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            <span className={styles.addLabel}>{addLabel}</span>
          </button>
        )}
      </div>

      {(search || filters.length > 0) && (
        <div className={styles.toolbar} role="search">
          {search && <SearchBox {...search} />}
          {filters.map((f) => (
            <select
              key={f.id}
              className={`form-select ${styles.filter}`}
              aria-label={f.label}
              value={f.value}
              onChange={(e) => f.onChange(e.target.value)}
            >
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}
    </>
  );
}
