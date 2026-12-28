"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { use, useMemo } from "react";
import { browser } from "react-dom";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Skeleton from "@/components/common/Skeleton";
import HotelCard, { HotelCardSkeleton } from "@/components/hotel/HotelCard";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useWishlistIds } from "@/hooks/useWishlist";
import { formatNumber } from "@/lib/format";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useGetHotelsQuery } from "@/services/liteApi";
import styles from "./WishlistView.module.scss";

// /wishlist: Mock API giữ mã khách sạn, LiteAPI cho tên, ảnh, sao, điểm (mục 7.7 báo cáo)
export default function WishlistView() {
  use(browser("Yêu thích cần phiên đăng nhập trong localStorage"));
  const { ready } = useRequireAuth(); // chưa đăng nhập: sang /login?next=/wishlist
  const { query: wishlist } = useWishlistIds();
  const { data: destinations } = useGetDestinationsQuery();

  // Thứ tự mới lưu lên đầu (Mock API đã sắp). Sắp xếp id trước khi gọi để cache không phụ thuộc thứ tự
  const items = wishlist.data;
  const ids = useMemo(() => (items ?? []).map((w) => w.hotelId), [items]);
  const key = useMemo(() => [...ids].sort().join(","), [ids]);
  const hotelsQuery = useGetHotelsQuery(key ? { hotelIds: key, limit: ids.length } : skipToken);

  // Bỏ tim: Mock API xoá ngay (cập nhật lạc quan), thẻ biến mất mà không phải chờ tải lại danh sách khách sạn
  const hotels = useMemo(() => {
    const byId = new Map((hotelsQuery.data?.hotels ?? []).map((h) => [h.id, h]));
    return ids.map((id) => byId.get(id)).filter((h) => h !== undefined);
  }, [ids, hotelsQuery.data]);

  if (!ready) return <WishlistSkeleton />;

  const loading = wishlist.isLoading || (ids.length > 0 && hotelsQuery.isLoading);
  const error = wishlist.isError ? wishlist : hotelsQuery.isError ? hotelsQuery : null;

  return (
    <div className="container py-4 py-lg-5">
      <h1 className={styles.title}>Yêu thích</h1>
      <p className={styles.lead} aria-live="polite">
        {loading ? "Đang tải…" : ids.length > 0 ? `${formatNumber(ids.length)} khách sạn đã lưu` : ""}
      </p>

      {error ? (
        <ErrorState message="Chưa tải được danh sách yêu thích." onRetry={error.refetch} />
      ) : loading ? (
        <ul className={styles.grid} aria-busy="true">
          {[0, 1, 2, 3].map((i) => (
            <li key={i}>
              <HotelCardSkeleton />
            </li>
          ))}
        </ul>
      ) : ids.length === 0 ? (
        <EmptyState
          icon="heart"
          title="Chưa có khách sạn yêu thích"
          action={
            <Link href="/" className="btn btn-primary">
              Khám phá khách sạn
            </Link>
          }
        >
          Bấm biểu tượng trái tim trên thẻ khách sạn hoặc trang chi tiết để lưu lại và so sánh sau.
        </EmptyState>
      ) : (
        <>
          <ul className={styles.grid}>
            {hotels.map((hotel, index) => (
              <li key={hotel.id}>
                {/* Hàng đầu nằm ngay màn hình đầu: tải ảnh ngay */}
                <HotelCard hotel={hotel} destinations={destinations} eager={index < 4} />
              </li>
            ))}
          </ul>
          {/* Khách sạn LiteAPI đã gỡ (hiếm): không có thẻ, nhưng vẫn báo để người dùng biết vì sao thiếu */}
          {hotels.length < ids.length && !hotelsQuery.isFetching && (
            <p className="small text-body-secondary mt-3">
              {ids.length - hotels.length} khách sạn đã lưu không còn trên Vivu Stay nên không hiển thị.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export function WishlistSkeleton() {
  return (
    <div className="container py-4 py-lg-5" aria-busy="true" aria-label="Đang tải danh sách yêu thích">
      <Skeleton width={180} height={38} />
      <Skeleton width={150} height={18} className="mt-2 mb-4" />
      <ul className={styles.grid}>
        {[0, 1, 2, 3].map((i) => (
          <li key={i}>
            <HotelCardSkeleton />
          </li>
        ))}
      </ul>
    </div>
  );
}
