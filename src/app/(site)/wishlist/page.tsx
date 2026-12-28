import type { Metadata } from "next";
import { Suspense } from "react";
import WishlistView, { WishlistSkeleton } from "@/features/wishlist/WishlistView";

export const metadata: Metadata = {
  title: "Yêu thích",
  description: "Các khách sạn bạn đã lưu trên Vivu Stay.",
};

export default function WishlistPage() {
  return (
    <Suspense fallback={<WishlistSkeleton />}>
      <WishlistView />
    </Suspense>
  );
}
