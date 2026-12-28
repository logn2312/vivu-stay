"use client";

import ErrorState from "@/components/common/ErrorState";
import HotelCard, { HotelCardSkeleton } from "@/components/hotel/HotelCard";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useGetHotelsQuery } from "@/services/liteApi";
import styles from "./Home.module.scss";

const SHOW = 4;

// Khách sạn điểm từ 9 trở lên với ít nhất 500 đánh giá (điểm cao mà ít đánh giá thì chưa đáng tin)
export default function TopRatedHotels() {
  const { data, isLoading, isError, refetch } = useGetHotelsQuery({ minRating: 9, minReviewsCount: 500, limit: 12 });
  const { data: destinations } = useGetDestinationsQuery();
  const hotels = [...(data?.hotels ?? [])].sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount).slice(0, SHOW);

  return (
    <section className="container py-4 mb-4" aria-labelledby="danh-gia-cao">
      <h2 id="danh-gia-cao" className={styles.sectionTitle}>
        Khách sạn được đánh giá cao
      </h2>
      <p className={styles.sectionLead}>Theo điểm của khách đã lưu trú</p>

      {isError ? (
        <ErrorState message="Chưa tải được danh sách khách sạn." onRetry={refetch} />
      ) : (
        <ul className={styles.hotels} aria-busy={isLoading} aria-label={isLoading ? "Đang tải khách sạn" : undefined}>
          {isLoading || !data
            ? Array.from({ length: SHOW }, (_, i) => (
                <li key={i}>
                  <HotelCardSkeleton />
                </li>
              ))
            : hotels.map((hotel) => (
                <li key={hotel.id}>
                  <HotelCard hotel={hotel} destinations={destinations} />
                </li>
              ))}
        </ul>
      )}
      {!isLoading && data && hotels.length === 0 && <p className="text-body-secondary">Chưa có khách sạn để gợi ý.</p>}
    </section>
  );
}
