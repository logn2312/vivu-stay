import type { Metadata } from "next";
import { Suspense } from "react";
import HotelDetailView, { HotelDetailSkeleton } from "@/features/hotel/HotelDetailView";

// Tiêu đề chung lúc build; khi có dữ liệu, HotelDetailView đổi tiêu đề tab thành tên khách sạn
export const metadata: Metadata = {
  title: "Chi tiết khách sạn",
  description: "Ảnh, tiện nghi, phòng trống và giá cho cả kỳ nghỉ, chính sách huỷ, đánh giá của khách và vị trí trên bản đồ.",
};

// Không đọc params ở đây: HotelDetailView lấy mã khách sạn bằng useParams() trên trình duyệt,
// nên trang vẫn có khung tĩnh dựng sẵn cho mọi mã khách sạn
export default function HotelPage() {
  return (
    <Suspense fallback={<HotelDetailSkeleton />}>
      <HotelDetailView />
    </Suspense>
  );
}
