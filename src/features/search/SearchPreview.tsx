"use client";

import { useSearchParams } from "next/navigation";
import { use, useEffect, useMemo } from "react";
import { browser } from "react-dom";
import SearchBar from "@/components/search/SearchBar";
import { guestSummary } from "@/components/search/GuestPicker";
import { cityLabel } from "@/lib/cityNames";
import { formatDate, nightsBetween } from "@/lib/date";
import { fromSearchParams } from "@/lib/searchParams";
import { searchSchema } from "@/schemas/search";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useAppDispatch } from "@/store/hooks";
import { searchChanged } from "@/store/searchSlice";

// Đọc tìm kiếm từ URL, điền lại thanh tìm kiếm và tóm tắt. Danh sách kết quả làm ở thẻ sau.
export default function SearchPreview() {
  use(browser("Ngày mặc định của tìm kiếm phụ thuộc ngày hôm nay"));
  const params = useSearchParams();
  const key = params.toString();
  const draft = useMemo(() => fromSearchParams(new URLSearchParams(key)), [key]);
  const result = searchSchema.safeParse(draft);
  const { data: destinations } = useGetDestinationsQuery();
  const dispatch = useAppDispatch();

  // Nhớ lần tìm này cho thanh tìm kiếm ở các trang khác
  useEffect(() => {
    dispatch(searchChanged(draft));
  }, [dispatch, draft]);

  return (
    <>
      <h1 className="h3 fw-bold mb-3">{draft.city ? `Khách sạn ở ${cityLabel(draft.city, destinations)}` : "Tìm khách sạn"}</h1>
      {/* key: URL đổi thì tạo lại thanh tìm kiếm với giá trị mới */}
      <SearchBar key={key} initial={draft} />
      <div className="mt-4">
        {result.success ? (
          <p className="text-body-secondary" id="tom-tat-tim-kiem">
            {formatDate(result.data.checkin)} — {formatDate(result.data.checkout)} · {nightsBetween(result.data.checkin, result.data.checkout)} đêm ·{" "}
            {guestSummary(result.data.rooms)}. Danh sách khách sạn và giá sẽ có ở thẻ &quot;Kết quả tìm kiếm&quot;.
          </p>
        ) : (
          <div className="alert alert-warning" role="alert" id="tom-tat-tim-kiem">
            {result.error.issues[0]?.message ?? "Thông tin tìm kiếm chưa hợp lệ"}. Sửa ở thanh tìm kiếm phía trên rồi bấm Tìm.
          </div>
        )}
      </div>
    </>
  );
}
