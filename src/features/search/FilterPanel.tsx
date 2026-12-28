"use client";

import { useId, useState } from "react";
import { formatPrice } from "@/lib/format";
import { FACILITY_GROUPS, type FacilityKey, type Filters, SCORE_OPTIONS } from "@/lib/searchFilters";
import styles from "./SearchView.module.scss";

interface FilterPanelProps {
  filters: Filters;
  onChange: (patch: Partial<Filters>) => void;
  onReset: () => void;
  activeCount: number;
  range: { min: number; max: number } | null; // giá thấp nhất, cao nhất trong kết quả
  hideTitle?: boolean; // trong Offcanvas đã có tiêu đề "Bộ lọc"
}

function toggle<T>(list: T[], value: T) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// Ô nhập giá: gõ xong (Enter hoặc rời ô) mới áp dụng, để không lọc lại sau mỗi chữ số
function PriceFilter({ filters, onChange, range }: Pick<FilterPanelProps, "filters" | "onChange" | "range">) {
  const id = useId();
  const [min, setMin] = useState(filters.minPrice ? String(filters.minPrice) : "");
  const [max, setMax] = useState(filters.maxPrice ? String(filters.maxPrice) : "");

  function apply() {
    const lo = Number(min) || null;
    const hi = Number(max) || null;
    // Gõ ngược (từ > đến) thì đổi chỗ cho đúng
    const [minPrice, maxPrice] = lo && hi && lo > hi ? [hi, lo] : [lo, hi];
    if (minPrice !== filters.minPrice || maxPrice !== filters.maxPrice) onChange({ minPrice, maxPrice });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <div className="row g-2">
        <div className="col-6">
          <label htmlFor={`${id}-min`} className="form-label small mb-1">
            Từ (₫)
          </label>
          <input id={`${id}-min`} type="number" inputMode="numeric" min={0} step={100000} className="form-control form-control-sm" value={min} onChange={(e) => setMin(e.target.value)} onBlur={apply} />
        </div>
        <div className="col-6">
          <label htmlFor={`${id}-max`} className="form-label small mb-1">
            Đến (₫)
          </label>
          <input id={`${id}-max`} type="number" inputMode="numeric" min={0} step={100000} className="form-control form-control-sm" value={max} onChange={(e) => setMax(e.target.value)} onBlur={apply} />
        </div>
      </div>
      {range && (
        <p className="small text-body-secondary mt-2 mb-0">
          Trong kết quả: {formatPrice(range.min)} – {formatPrice(range.max)}
        </p>
      )}
      {/* Nút ẩn để Enter trong ô nhập gửi form */}
      <button type="submit" className="visually-hidden" tabIndex={-1}>
        Áp dụng giá
      </button>
    </form>
  );
}

// Đổi ô nào là áp dụng ngay (cập nhật URL). Mỗi nhóm là fieldset + legend để trình đọc màn hình đọc tên nhóm
export default function FilterPanel({ filters, onChange, onReset, activeCount, range, hideTitle = false }: FilterPanelProps) {
  const id = useId();
  const priceKey = `${filters.minPrice}-${filters.maxPrice}`; // URL đổi (xoá bộ lọc...) thì tạo lại ô giá

  return (
    <div className={styles.filters}>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className={hideTitle ? "visually-hidden" : "h6 fw-bold mb-0"}>Bộ lọc</h2>
        {activeCount > 0 && (
          <button type="button" className="btn btn-link btn-sm p-0" onClick={onReset}>
            Xoá bộ lọc ({activeCount})
          </button>
        )}
      </div>

      <fieldset className={styles.group}>
        <legend>Phổ biến</legend>
        <div className="form-check">
          <input id={`${id}-free`} type="checkbox" className="form-check-input" checked={filters.freeCancel} onChange={(e) => onChange({ freeCancel: e.target.checked })} />
          <label htmlFor={`${id}-free`} className="form-check-label">
            Huỷ miễn phí
          </label>
        </div>
        <div className="form-check">
          <input id={`${id}-meal`} type="checkbox" className="form-check-input" checked={filters.breakfast} onChange={(e) => onChange({ breakfast: e.target.checked })} />
          <label htmlFor={`${id}-meal`} className="form-check-label">
            Có bữa sáng
          </label>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Tổng giá cho cả kỳ nghỉ</legend>
        <PriceFilter key={priceKey} filters={filters} onChange={onChange} range={range} />
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Hạng sao</legend>
        <div className={styles.starOptions}>
          {[5, 4, 3, 2, 1].map((star) => (
            <div key={star}>
              <input
                id={`${id}-star-${star}`}
                type="checkbox"
                className="btn-check"
                checked={filters.stars.includes(star)}
                onChange={() => onChange({ stars: toggle(filters.stars, star) })}
              />
              <label htmlFor={`${id}-star-${star}`} className="btn btn-outline-dark btn-sm">
                {star} <i className="bi bi-star-fill" aria-hidden="true" />
                <span className="visually-hidden"> sao</span>
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Điểm đánh giá</legend>
        {[{ value: null, label: "Tất cả" }, ...SCORE_OPTIONS].map((o) => (
          <div key={o.label} className="form-check">
            <input
              id={`${id}-score-${o.value ?? 0}`}
              type="radio"
              name={`${id}-score`}
              className="form-check-input"
              checked={filters.minScore === o.value}
              onChange={() => onChange({ minScore: o.value })}
            />
            <label htmlFor={`${id}-score-${o.value ?? 0}`} className="form-check-label">
              {o.label}
            </label>
          </div>
        ))}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>Tiện nghi</legend>
        {FACILITY_GROUPS.map((g) => (
          <div key={g.key} className="form-check">
            <input
              id={`${id}-fac-${g.key}`}
              type="checkbox"
              className="form-check-input"
              checked={filters.facilities.includes(g.key)}
              onChange={() => onChange({ facilities: toggle<FacilityKey>(filters.facilities, g.key) })}
            />
            <label htmlFor={`${id}-fac-${g.key}`} className="form-check-label">
              {g.label}
            </label>
          </div>
        ))}
      </fieldset>
    </div>
  );
}
