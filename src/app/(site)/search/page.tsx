import type { Metadata } from "next";
import { Suspense } from "react";
import SearchView, { SearchViewSkeleton } from "@/features/search/SearchView";

export const metadata: Metadata = {
  title: "Kết quả tìm kiếm",
  description: "Khách sạn còn phòng, giá cho cả kỳ nghỉ, lọc theo giá, hạng sao, điểm, tiện nghi và xem trên bản đồ.",
};

// SearchView chỉ render trên trình duyệt (cần URL và ngày hôm nay); HTML dựng sẵn là khung giữ chỗ
export default function SearchPage() {
  return (
    <Suspense fallback={<SearchViewSkeleton />}>
      <SearchView />
    </Suspense>
  );
}
