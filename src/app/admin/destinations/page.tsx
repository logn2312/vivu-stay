import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageSkeleton from "@/features/admin/AdminPageSkeleton";
import DestinationsView from "@/features/admin/destinations/DestinationsView";

export const metadata: Metadata = { title: "Điểm đến nổi bật" };

export default function AdminDestinationsPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <DestinationsView />
    </Suspense>
  );
}
