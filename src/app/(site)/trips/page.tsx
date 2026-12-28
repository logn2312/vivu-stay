import type { Metadata } from "next";
import { Suspense } from "react";
import TripsView, { TripsSkeleton } from "@/features/trips/TripsView";

export const metadata: Metadata = {
  title: "Chuyến đi của tôi",
  description: "Các đơn đặt phòng sắp tới, đã hoàn thành và đã huỷ của bạn.",
  robots: { index: false },
};

export default function TripsPage() {
  return (
    <Suspense fallback={<TripsSkeleton />}>
      <TripsView />
    </Suspense>
  );
}
