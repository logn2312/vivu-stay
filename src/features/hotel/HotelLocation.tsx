"use client";

import dynamic from "next/dynamic";
import { useId } from "react";
import Skeleton from "@/components/common/Skeleton";
import type { HotelDetail } from "@/types/lite";
import styles from "./HotelDetail.module.scss";

// Leaflet đọc window ngay lúc import: chỉ tải trên trình duyệt
const HotelMap = dynamic(() => import("@/components/map/HotelMap"), {
  ssr: false,
  loading: () => <Skeleton height={360} radius={16} />,
});

const distance = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export default function HotelLocation({ hotel, sectionId }: { hotel: HotelDetail; sectionId: string }) {
  const id = useId();
  const { latitude, longitude } = hotel.location ?? { latitude: 0, longitude: 0 };
  const hasLocation = Number.isFinite(latitude) && Number.isFinite(longitude) && (latitude !== 0 || longitude !== 0);
  const places = [...(hotel.poi ?? [])].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 6);

  return (
    <section id={sectionId} aria-labelledby={`${id}-title`} className={`${styles.section} ${styles.anchor}`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        Vị trí
      </h2>
      {hasLocation ? (
        // Bản đồ một ghim, dùng lại HotelMap của trang tìm kiếm (không truyền giá: ghim là icon)
        <HotelMap hotels={[{ id: hotel.id, name: hotel.name, latitude, longitude, rating: hotel.rating }]} height="360px" hideLink scrollWheelZoom={false} />
      ) : (
        <p className="text-body-secondary">Khách sạn chưa có toạ độ trên bản đồ.</p>
      )}
      <p className="mt-2 mb-0">
        <i className="bi bi-geo-alt me-1" aria-hidden="true" />
        {hotel.address}
      </p>
      {places.length > 0 && (
        <>
          <h3 className="h6 fw-bold mt-3">Địa điểm lân cận</h3>
          <ul className={styles.places}>
            {places.map((p) => (
              <li key={p.name}>
                <span>{p.name}</span>
                <span className="text-body-secondary">{distance.format(p.distanceKm)} km</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
