"use client";

import { useRouter } from "next/navigation";
import { Suspense, use, useId, useState } from "react";
import { browser } from "react-dom";
import Skeleton from "@/components/common/Skeleton";
import { defaultDraft, toSearchParams } from "@/lib/searchParams";
import { searchSchema, type SearchDraft } from "@/schemas/search";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { searchChanged, selectSearchDraft } from "@/store/searchSlice";
import DateRangeField from "./DateRangeField";
import DestinationAutocomplete from "./DestinationAutocomplete";
import GuestPicker from "./GuestPicker";
import styles from "./SearchBar.module.scss";

type FieldErrors = Partial<Record<"city" | "dates" | "rooms", string>>;

interface SearchBarProps {
  initial?: SearchDraft; // trang /search truyền giá trị đọc từ URL
}

function SearchForm({ initial }: SearchBarProps) {
  // Ngày mặc định phụ thuộc "hôm nay", thứ không có lúc build: chỉ render phần này trên trình duyệt.
  // Lúc prerender, React dừng ở đây và in khung giữ chỗ (fallback của Suspense bên dưới).
  use(browser("Thanh tìm kiếm cần ngày hôm nay để đặt ngày mặc định"));

  const router = useRouter();
  const dispatch = useAppDispatch();
  const saved = useAppSelector(selectSearchDraft);
  const [draft, setDraft] = useState<SearchDraft>(() => initial ?? saved ?? defaultDraft());
  const [errors, setErrors] = useState<FieldErrors>({});
  const id = useId();

  function update(patch: Partial<SearchDraft>) {
    setDraft((d) => ({ ...d, ...patch }));
    // Sửa ô nào thì xoá lỗi của ô đó
    setErrors((e) => ({
      ...e,
      ...("city" in patch && { city: undefined }),
      ...(("checkin" in patch || "checkout" in patch) && { dates: undefined }),
      ...("rooms" in patch && { rooms: undefined }),
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = searchSchema.safeParse(draft);
    if (!result.success) {
      const next: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] === "city" ? "city" : issue.path[0] === "rooms" ? "rooms" : "dates";
        next[field] ??= issue.message; // mỗi ô chỉ hiện lỗi đầu tiên
      }
      setErrors(next);
      return;
    }
    dispatch(searchChanged(draft));
    router.push(`/search?${toSearchParams(result.data)}`);
  }

  const errorList = (Object.entries(errors) as [keyof FieldErrors, string | undefined][]).filter(([, m]) => m);

  return (
    <form className={styles.bar} onSubmit={handleSubmit} noValidate role="search" aria-label="Tìm khách sạn">
      <div className={styles.fields}>
        <DestinationAutocomplete value={draft.city} onChange={(city) => update({ city })} error={errors.city} errorId={`${id}-city`} />
        <DateRangeField checkin={draft.checkin} checkout={draft.checkout} onChange={update} error={errors.dates} errorId={`${id}-dates`} />
        <GuestPicker rooms={draft.rooms} onChange={(rooms) => update({ rooms })} error={errors.rooms} errorId={`${id}-rooms`} />
        <button type="submit" className={`btn btn-primary ${styles.submit}`}>
          <i className="bi bi-search me-2" aria-hidden="true" />
          <span className="d-lg-none">Tìm khách sạn</span>
          <span className="d-none d-lg-inline">Tìm</span>
        </button>
      </div>

      {errorList.length > 0 && (
        <ul className={styles.errors} role="alert">
          {errorList.map(([field, message]) => (
            <li key={field} id={`${id}-${field}`}>
              <i className="bi bi-exclamation-circle me-1" aria-hidden="true" />
              {message}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

// Khung giữ chỗ cùng chiều cao thanh thật, để trang không nhảy khi thanh tìm kiếm hiện ra
function SearchBarSkeleton() {
  return (
    <div className={styles.bar} aria-busy="true" aria-label="Đang tải thanh tìm kiếm">
      <div className={styles.fields}>
        {[0, 1, 2].map((i) => (
          <div key={i} className={styles.segment}>
            <div className={styles.segmentBody}>
              <Skeleton width={90} height={12} />
              <Skeleton width="80%" height={18} className="mt-2" />
            </div>
          </div>
        ))}
        <Skeleton width={140} height={56} radius={999} className={styles.submit} />
      </div>
    </div>
  );
}

export default function SearchBar(props: SearchBarProps) {
  return (
    <Suspense fallback={<SearchBarSkeleton />}>
      <SearchForm {...props} />
    </Suspense>
  );
}
