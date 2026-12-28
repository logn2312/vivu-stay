import type { Metadata } from "next";
import { Suspense } from "react";
import BookingDetailView, { BookingDetailSkeleton } from "@/features/trips/BookingDetailView";

export const metadata: Metadata = {
  title: "Chi tiết đặt phòng",
  description: "Mã đặt phòng, phòng, khách, chính sách huỷ và thanh toán của đơn.",
  robots: { index: false },
};

// Như trang khách sạn: không đọc params ở đây, BookingDetailView lấy mã đơn bằng useParams() trên trình duyệt
export default function BookingPage() {
  return (
    <Suspense fallback={<BookingDetailSkeleton />}>
      <BookingDetailView />
    </Suspense>
  );
}
