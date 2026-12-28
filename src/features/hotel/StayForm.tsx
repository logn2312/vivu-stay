"use client";

import { useId, useState } from "react";
import DateRangeField from "@/components/search/DateRangeField";
import GuestPicker from "@/components/search/GuestPicker";
import searchStyles from "@/components/search/SearchBar.module.scss";
import { searchSchema, type SearchDraft } from "@/schemas/search";
import styles from "./HotelDetail.module.scss";

interface StayFormProps {
  initial: SearchDraft;
  city: string; // schema cần điểm đến; ở trang khách sạn lấy luôn thành phố của khách sạn
  onSubmit: (draft: SearchDraft) => void;
  onCancel?: () => void;
}

// Đổi ngày và số khách ngay trên trang khách sạn, không phải quay lại trang tìm kiếm.
// Dùng lại ô chọn ngày và ô chọn khách của thanh tìm kiếm, kiểm tra bằng cùng searchSchema.
export default function StayForm({ initial, city, onSubmit, onCancel }: StayFormProps) {
  const id = useId();
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState<{ field: "dates" | "rooms"; message: string } | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = searchSchema.safeParse({ ...draft, city });
    if (!result.success) {
      const issue = result.error.issues[0];
      setError({ field: issue.path[0] === "rooms" ? "rooms" : "dates", message: issue.message });
      return;
    }
    onSubmit(draft);
  }

  return (
    <form className={`${searchStyles.bar} ${styles.stayForm}`} onSubmit={handleSubmit} noValidate aria-label="Đổi ngày và số khách">
      <div className={styles.stayFields}>
        <DateRangeField
          checkin={draft.checkin}
          checkout={draft.checkout}
          onChange={(dates) => {
            setDraft((d) => ({ ...d, ...dates }));
            setError(null);
          }}
          error={error?.field === "dates" ? error.message : undefined}
          errorId={`${id}-error`}
        />
        <GuestPicker
          rooms={draft.rooms}
          onChange={(rooms) => {
            setDraft((d) => ({ ...d, rooms }));
            setError(null);
          }}
          error={error?.field === "rooms" ? error.message : undefined}
          errorId={`${id}-error`}
        />
        <div className={styles.stayActions}>
          {onCancel && (
            <button type="button" className="btn btn-outline-dark" onClick={onCancel}>
              Huỷ
            </button>
          )}
          <button type="submit" className="btn btn-primary">
            Cập nhật giá
          </button>
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} className={searchStyles.errors} role="alert">
          <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
          {error.message}
        </p>
      )}
    </form>
  );
}
