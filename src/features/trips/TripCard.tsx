import Link from "next/link";
import BookingStatusBadge from "@/components/booking/BookingStatusBadge";
import SafeImage from "@/components/common/SafeImage";
import { formatDateWithWeekday, nightsBetween } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import { guestsLabel } from "@/lib/searchParams";
import { cancelOutcome, countdownLabel, type TripTab } from "@/lib/trips";
import type { BookingLink, Review } from "@/types/app";
import type { Booking } from "@/types/lite";
import styles from "./Trips.module.scss";

interface TripCardProps {
  booking: Booking;
  link?: BookingLink;
  review?: Review;
  tab: TripTab;
  today: string;
  eager?: boolean;
}

// Một đơn trong danh sách Chuyến đi: ảnh, khách sạn, ngày, khách, giá, trạng thái (wireframe 07)
export default function TripCard({ booking, link, review, tab, today, eager }: TripCardProps) {
  const { hotel } = booking;
  const href = `/trips/${encodeURIComponent(booking.bookingId)}`;
  const nights = nightsBetween(booking.checkin, booking.checkout);
  const rooms = link?.occupancies.length ?? booking.bookedRooms.length;
  const guests = link ? guestsLabel(link.occupancies.map((o) => ({ adults: o.adults, children: o.childrenAges }))) : `${rooms} phòng`;
  const outcome = cancelOutcome(booking);
  const where = [hotel.address, hotel.city].filter(Boolean).join(", ");

  return (
    <article className={styles.card} aria-labelledby={`chuyen-di-${booking.bookingId}`}>
      <div className={styles.media}>
        <SafeImage
          src={hotel.thumbnail}
          alt=""
          fill
          sizes="(min-width: 768px) 12.5rem, 100vw"
          loading={eager ? "eager" : "lazy"}
          className={styles.photo}
        />
        <BookingStatusBadge status={booking.status} className={styles.mobileBadge} />
      </div>

      <div className={styles.body}>
        <h2 id={`chuyen-di-${booking.bookingId}`} className={styles.name}>
          {/* Cả thẻ bấm được nhờ stretched-link; nút "Xem chi tiết" dưới cũng trỏ cùng chỗ cho người dùng bàn phím */}
          <Link href={href} className="stretched-link">
            {hotel.name || link?.hotelName}
          </Link>
        </h2>
        {where && <p className={styles.where}>{where}</p>}
        <p className={styles.dates}>
          <i className="bi bi-calendar3 me-2" aria-hidden="true" />
          {formatDateWithWeekday(booking.checkin)} — {formatDateWithWeekday(booking.checkout)} · {nights} đêm
        </p>
        <p className={styles.meta}>
          {guests} · Mã {booking.bookingId}
        </p>
        {outcome && (
          <p className={styles.meta}>
            {outcome.at && `Huỷ lúc ${outcome.at.time} ngày ${outcome.at.date} · `}
            Hoàn {formatPrice(outcome.refund)}
            {outcome.fee > 0 && `, phí huỷ ${formatPrice(outcome.fee)}`}
          </p>
        )}
      </div>

      <div className={styles.side}>
        <div className={styles.badges}>
          <BookingStatusBadge status={booking.status} className={styles.desktopBadge} />
          {tab === "upcoming" && <span className={styles.countdown}>{countdownLabel(booking.checkin, booking.checkout, today)}</span>}
          {tab === "completed" && review && <span className={styles.countdown}>Đã đánh giá {review.score}/10</span>}
        </div>
        <strong className={styles.price}>{formatPrice(booking.price)}</strong>
        <Link href={href} className={`btn btn-outline-dark ${styles.action}`} tabIndex={-1} aria-hidden="true">
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}
