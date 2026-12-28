"use client";

import HotelCard from "@/components/hotel/HotelCard";
import { useRecentlyViewed } from "@/hooks/useRecentlyViewed";
import { clearRecentlyViewed } from "@/lib/recentlyViewed";
import { useGetDestinationsQuery } from "@/services/appApi";
import styles from "./Home.module.scss";

const SHOW = 4;

// "Đã xem gần đây": đọc localStorage, chưa xem khách sạn nào thì ẩn hẳn mục này.
// Đặt cuối trang chủ: mục này chỉ hiện ra sau khi trình duyệt đọc localStorage,
// nằm trên cùng thì sẽ đẩy cả trang xuống (giật bố cục, CLS)
export default function RecentlyViewed() {
  const recent = useRecentlyViewed();
  const { data: destinations } = useGetDestinationsQuery();
  if (recent.length === 0) return null;

  return (
    <section className="container py-4 mb-4" aria-labelledby="da-xem-gan-day">
      <div className={styles.sectionHead}>
        <div>
          <h2 id="da-xem-gan-day" className={styles.sectionTitle}>
            Đã xem gần đây
          </h2>
          <p className={styles.sectionLead}>Lưu trên trình duyệt này</p>
        </div>
        <button type="button" className="btn btn-link btn-sm" onClick={clearRecentlyViewed}>
          Xoá lịch sử xem
        </button>
      </div>
      <ul className={styles.hotels}>
        {recent.slice(0, SHOW).map((hotel) => (
          <li key={hotel.id}>
            <HotelCard hotel={hotel} destinations={destinations} />
          </li>
        ))}
      </ul>
    </section>
  );
}
