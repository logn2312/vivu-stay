import Link from "next/link";
import SafeImage from "@/components/common/SafeImage";
import ScoreBadge from "@/components/common/ScoreBadge";
import Skeleton from "@/components/common/Skeleton";
import StarRating from "@/components/common/StarRating";
import { cityLabel } from "@/lib/cityNames";
import { formatPrice } from "@/lib/format";
import type { Destination } from "@/types/app";
import type { Hotel } from "@/types/lite";
import styles from "./HotelCard.module.scss";
import WishlistButton from "./WishlistButton";

// Hotel (từ /data/hotels) và SearchHotel (từ tìm giá) đều có đủ các trường này
type HotelSummary = Pick<Hotel, "id" | "name" | "city" | "stars" | "rating" | "reviewCount" | "main_photo"> & { address?: string };

export interface HotelOffer {
  price: number; // tổng cho cả kỳ nghỉ, mọi phòng
  stayLabel: string; // "2 đêm, 2 người lớn"
  freeCancel: boolean;
  breakfast: boolean;
}

interface HotelCardProps {
  hotel: HotelSummary;
  destinations?: Destination[]; // để hiện tên thành phố có dấu
  offer?: HotelOffer; // có giá (trang kết quả tìm kiếm)
  query?: string; // tham số tìm kiếm gắn vào link, để trang chi tiết biết ngày và số khách
  layout?: "grid" | "list"; // list: ảnh bên trái từ tablet trở lên
  eager?: boolean; // thẻ đầu danh sách: tải ảnh ngay, không lazy (ảnh lớn nhất màn hình đầu)
}

export default function HotelCard({ hotel, destinations, offer, query, layout = "grid", eager = false }: HotelCardProps) {
  const href = `/hotels/${hotel.id}${query ? `?${query}` : ""}`;
  return (
    <article className={`${styles.card} ${layout === "list" ? styles.list : ""}`}>
      <div className={styles.photo}>
        <SafeImage
          src={hotel.main_photo}
          alt=""
          fill
          loading={eager ? "eager" : "lazy"}
          sizes={layout === "list" ? "(min-width: 768px) 280px, 90vw" : "(min-width: 1200px) 290px, (min-width: 768px) 45vw, 90vw"}
          className={styles.img}
        />
        <WishlistButton hotelId={hotel.id} hotelName={hotel.name} className={styles.wish} />
      </div>
      <div className={styles.body}>
        {/* Cả thẻ bấm được nhờ ::after của link phủ kín thẻ (stretched link) */}
        <h3 className={styles.name}>
          <Link href={href} className="stretched-link">
            {hotel.name}
          </Link>
        </h3>
        <p className={styles.meta}>
          <StarRating stars={hotel.stars} />
          <span>{cityLabel(hotel.city, destinations)}</span>
        </p>
        {layout === "list" && hotel.address && <p className={styles.address}>{hotel.address}</p>}
        <ScoreBadge score={hotel.rating} reviewCount={hotel.reviewCount} />
      </div>
      {offer && (
        <div className={styles.offer}>
          <ul className={styles.perks}>
            {offer.freeCancel && (
              <li className={styles.free}>
                <i className="bi bi-check2" aria-hidden="true" /> Huỷ miễn phí
              </li>
            )}
            {offer.breakfast && (
              <li>
                <i className="bi bi-cup-hot" aria-hidden="true" /> Có bữa sáng
              </li>
            )}
          </ul>
          <div className={styles.price}>
            <span className={styles.stay}>{offer.stayLabel}</span>
            <strong>{formatPrice(offer.price)}</strong>
          </div>
          <span className={`btn btn-primary btn-sm ${styles.cta}`} aria-hidden="true">
            Xem phòng
          </span>
        </div>
      )}
    </article>
  );
}

export function HotelCardSkeleton({ layout = "grid" }: { layout?: "grid" | "list" }) {
  return (
    <div className={`${styles.card} ${layout === "list" ? styles.list : ""}`} aria-hidden="true">
      <div className={styles.photo}>
        <Skeleton height="100%" radius={0} />
      </div>
      <div className={styles.body}>
        <Skeleton height={20} width="80%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={26} width="65%" />
      </div>
      {layout === "list" && (
        <div className={styles.offer}>
          <Skeleton height={14} width={90} />
          <Skeleton height={26} width={140} />
        </div>
      )}
    </div>
  );
}
