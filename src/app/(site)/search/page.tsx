import type { Metadata } from "next";
import { Suspense } from "react";
import SearchPreview from "@/features/search/SearchPreview";

export const metadata: Metadata = { title: "Kết quả tìm kiếm" };

// Trang tạm: thẻ "Kết quả tìm kiếm + Bản đồ" sẽ thay SearchPreview bằng danh sách khách sạn có giá
export default function SearchPage() {
  return (
    <div className="container py-4">
      <Suspense>
        <SearchPreview />
      </Suspense>
    </div>
  );
}
