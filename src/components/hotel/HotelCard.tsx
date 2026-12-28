import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";
import ScoreBadge from "@/components/common/ScoreBadge";
import Skeleton from "@/components/common/Skeleton";
import StarRating from "@/components/common/StarRating";
import { cityLabel } from "@/lib/cityNames";
import type { Destination } from "@/types/app";
import type { Hotel } from "@/types/lite";
import styles from "./HotelCard.module.scss";

interface HotelCardProps {
  hotel: Hotel;
  destinations?: Destination[]; // để hiện tên thành phố có dấu
}

// Bản cơ bản: ảnh, tên, sao, thành phố, điểm. Thẻ "Kết quả tìm kiếm" thêm giá, thẻ "Chi tiết" thêm nút tim.
export default function HotelCard({ hotel, destinations }: HotelCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <SafeImage src={hotel.main_photo} alt="" fill sizes="(min-width: 1200px) 290px, (min-width: 768px) 45vw, 90vw" className={styles.img} />
      </div>
      <div className={styles.body}>
        {/* Cả thẻ bấm được nhờ ::after của link phủ kín thẻ (stretched link) */}
        <h3 className={styles.name}>
          <Link href={`/hotels/${hotel.id}`} className="stretched-link">
            {hotel.name}
          </Link>
        </h3>
        <p className={styles.meta}>
          <StarRating stars={hotel.stars} />
          <span>{cityLabel(hotel.city, destinations)}</span>
        </p>
        <ScoreBadge score={hotel.rating} reviewCount={hotel.reviewCount} />
      </div>
    </article>
  );
}

export function HotelCardSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.photo}>
        <Skeleton height="100%" radius={0} />
      </div>
      <div className={styles.body}>
        <Skeleton height={20} width="80%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={26} width="65%" />
      </div>
    </div>
  );
}
