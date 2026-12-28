"use client";

import Link from "next/link";
import ErrorState from "@/components/common/ErrorState";
import SafeImage from "@/components/common/SafeImage";
import Skeleton from "@/components/common/Skeleton";
import { formatNumber } from "@/lib/format";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useGetHotelsQuery } from "@/services/liteApi";
import type { Destination } from "@/types/app";
import styles from "./Home.module.scss";

function HotelCount({ cityName }: { cityName: string }) {
  // limit 1: chỉ cần trường total. Proxy cache kết quả nhiều giờ nên không tốn lượt gọi LiteAPI
  const { data, isLoading } = useGetHotelsQuery({ cityName, limit: 1 });
  if (isLoading) return <Skeleton width={90} height={14} />;
  if (!data) return null;
  return <span>{formatNumber(data.total)} khách sạn</span>;
}

function DestinationCard({ destination }: { destination: Destination }) {
  // Chỉ gửi tên thành phố; trang /search tự điền ngày, số khách mặc định nếu thiếu
  const href = `/search?${new URLSearchParams({ city: destination.cityName })}`;
  return (
    <li className={styles.destination}>
      <div className={styles.destinationPhoto}>
        <SafeImage src={destination.image} alt="" fill sizes="(min-width: 992px) 280px, 45vw" className={styles.cover} />
      </div>
      <h3 className={styles.destinationName}>
        <Link href={href} className="stretched-link">
          {destination.displayName}
        </Link>
      </h3>
      <p className={styles.destinationMeta}>
        <HotelCount cityName={destination.cityName} />
      </p>
    </li>
  );
}

export default function FeaturedDestinations() {
  const { data, isLoading, isError, refetch } = useGetDestinationsQuery();

  return (
    <section className="container py-4" aria-labelledby="diem-den-noi-bat">
      <h2 id="diem-den-noi-bat" className={styles.sectionTitle}>
        Điểm đến nổi bật
      </h2>
      <p className={styles.sectionLead}>Thành phố do quản trị viên chọn</p>

      {isError ? (
        <ErrorState message="Chưa tải được điểm đến." onRetry={refetch} />
      ) : isLoading || !data ? (
        <ul className={styles.destinations} aria-busy="true" aria-label="Đang tải điểm đến">
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i} className={styles.destination}>
              <Skeleton height="100%" radius={16} className={styles.destinationPhoto} />
              <Skeleton width="60%" height={20} className="mt-2" />
            </li>
          ))}
        </ul>
      ) : data.length === 0 ? (
        <p className="text-body-secondary">Chưa có điểm đến nổi bật nào.</p>
      ) : (
        <ul className={styles.destinations}>
          {data.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </ul>
      )}
    </section>
  );
}
