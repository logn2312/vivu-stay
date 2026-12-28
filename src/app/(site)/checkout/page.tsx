import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutView, { CheckoutSkeleton } from "@/features/checkout/CheckoutView";

export const metadata: Metadata = {
  title: "Đặt phòng",
  description: "Nhập thông tin khách, xem lại chính sách huỷ và xác nhận đặt phòng.",
  robots: { index: false }, // trang riêng của từng lần đặt, không cần xuất hiện trên công cụ tìm kiếm
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <CheckoutView />
    </Suspense>
  );
}
