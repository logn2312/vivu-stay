"use client";

import { useId, useMemo, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { cityLabel } from "@/lib/cityNames";
import { buildCityOptions, findExactCity, matchCityOptions, type CityOption } from "@/lib/cityOptions";
import { useGetCitiesQuery } from "@/services/liteApi";
import styles from "../Admin.module.scss";

interface CityComboboxProps {
  value: string; // tên LiteAPI đã chọn, "" nếu chưa chọn
  onChange: (city: string, label: string) => void;
  taken: Set<string>; // thành phố đã là điểm đến nổi bật: hiện "Đã có", không chọn được
  error?: string;
}

const MAX_OPTIONS = 8;

// Chọn thành phố từ danh sách LiteAPI (mục 7.10 báo cáo): tên phải đúng tên LiteAPI thì trang chủ
// mới đếm được số khách sạn và tìm kiếm mới ra kết quả. Gõ không dấu vẫn ra ("hue" → Huế)
export default function CityCombobox({ value, onChange, taken, error }: CityComboboxProps) {
  const id = useId();
  const { data: cities = [], isLoading } = useGetCitiesQuery();
  const [text, setText] = useState<string | null>(null); // null: đang hiện tên của value
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = useDebounce(text ?? "", 200);

  const options = useMemo(() => buildCityOptions(cities, []), [cities]);
  const matches = useMemo(() => matchCityOptions(options, query, MAX_OPTIONS), [options, query]);
  const expanded = open && matches.length > 0;
  const shown = text ?? (value ? cityLabel(value) : "");

  function choose(option: CityOption) {
    if (taken.has(option.city)) return;
    onChange(option.city, option.label);
    setText(null);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (matches.length ? (i + step + matches.length) % matches.length : 0));
    } else if (e.key === "Enter" && expanded) {
      e.preventDefault(); // chọn gợi ý, chưa gửi form
      choose(matches[active] ?? matches[0]);
    } else if (e.key === "Escape" && expanded) {
      e.stopPropagation(); // Esc chỉ đóng danh sách gợi ý, không đóng cả Modal
      setOpen(false);
    }
  }

  // Rời ô mà chữ gõ trùng hẳn một thành phố thì tự chọn
  function handleBlur() {
    setOpen(false);
    if (text === null) return;
    const exact = findExactCity(options, text);
    if (exact && !taken.has(exact.city)) choose(exact);
  }

  const describedBy = error ? `${id}-loi` : `${id}-goi-y`;

  return (
    <div className="mb-3">
      <label htmlFor={`${id}-o`} className="form-label fw-semibold small">
        Thành phố
      </label>
      <div className={styles.combo}>
        <input
          id={`${id}-o`}
          className={`form-control ${error ? "is-invalid" : ""}`}
          placeholder={isLoading ? "Đang tải danh sách thành phố…" : "Gõ tên thành phố, ví dụ Huế"}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={`${id}-ds`}
          aria-activedescendant={expanded ? `${id}-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          value={shown}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
            if (value) onChange("", ""); // sửa chữ thì bỏ lựa chọn cũ, phải chọn lại từ gợi ý
          }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
        <ul id={`${id}-ds`} role="listbox" aria-label="Thành phố" className={styles.comboList} hidden={!expanded}>
          {matches.map((o, i) => {
            const isTaken = taken.has(o.city);
            return (
              <li
                key={o.city}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                aria-disabled={isTaken || undefined}
                className={isTaken ? styles.comboTaken : i === active ? styles.comboActive : styles.comboOption}
                onMouseDown={(e) => e.preventDefault()} // giữ focus ở ô nhập để onBlur không chạy trước onClick
                onClick={() => choose(o)}
                onMouseEnter={() => setActive(i)}
              >
                <span>{o.label}</span>
                <span className={styles.comboSub}>{isTaken ? "Đã có" : o.label !== o.city ? o.city : ""}</span>
              </li>
            );
          })}
        </ul>
      </div>
      {error ? (
        <div id={`${id}-loi`} className="invalid-feedback d-block">
          {error}
        </div>
      ) : (
        <div id={`${id}-goi-y`} className="form-text">
          {value ? `Tên trên LiteAPI: ${value}` : "Chọn từ gợi ý để tên khớp với dữ liệu khách sạn"}
        </div>
      )}
    </div>
  );
}
