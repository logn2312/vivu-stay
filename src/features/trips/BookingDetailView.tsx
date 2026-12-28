"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { use, useEffect, useMemo, useRef } from "react";
import { browser } from "react-dom";
import CancelTimeline from "@/components/booking/CancelTimeline";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import SafeImage from "@/components/common/SafeImage";
import Skeleton from "@/components/common/Skeleton";
import StarRating from "@/components/common/StarRating";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cancelSteps, priceBreakdown } from "@/lib/checkout";
import { formatDateWithWeekday, nightsBetween, to24h } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import { boardLabel } from "@/lib/rooms";
import { guestsLabel } from "@/lib/searchParams";
import { useGetMyBookingsQuery } from "@/services/appApi";
import { useGetBookingQuery } from "@/services/liteApi";
import { selectConfirmedBookingId } from "@/store/checkoutSlice";
import { useAppSelector } from "@/store/hooks";
import type { AppError, BookingLink } from "@/types/app";
import type { Booking, BookingStatus } from "@/types/lite";
import styles from "./BookingDetail.module.scss";

const STATUS: Record<BookingStatus, { label: string; className: string }> = {
  CONFIRMED: { label: "Đã xác nhận", className: styles.statusOk },
  CANCELLED: { label: "Đã huỷ", className: styles.statusCancel },
  CANCELLED_WITH_CHARGES: { label: "Đã huỷ (có phí)", className: styles.statusCancel },
};

// /trips/[bookingId]: trang "Đặt phòng thành công" ngay sau khi đặt, và trang chi tiết đơn (mục 7.6 báo cáo).
// Thẻ "Khu vực của tôi" sẽ thêm huỷ đơn, sửa thông tin khách, viết đánh giá
export default function BookingDetailView() {
  use(browser("Chi tiết đơn cần phiên đăng nhập trong localStorage"));
  const { ready, user } = useRequireAuth();
  const { bookingId: raw } = useParams<{ bookingId: string }>();
  const bookingId = decodeURIComponent(raw);
  const isAdmin = user?.role === "ADMIN";

  const bookingQuery = useGetBookingQuery(ready ? bookingId : skipToken);
  // Chủ đơn mới xem được: LiteAPI không biết tài khoản Vivu Stay, nên so với liên kết đơn ↔ tài khoản ở Mock API
  const linksQuery = useGetMyBookingsQuery(ready && !isAdmin ? undefined : skipToken);
  const link = linksQuery.data?.find((l) => l.bookingId === bookingId);
  const booking = bookingQuery.currentData;
  const justBooked = useAppSelector(selectConfirmedBookingId) === bookingId;

  useEffect(() => {
    if (booking) document.title = `Đơn ${booking.bookingId} | Vivu Stay`;
  }, [booking]);

  if (!ready || (!isAdmin && linksQuery.isLoading)) return <BookingDetailSkeleton />;

  const notFound = (
    <div className="container py-5">
      <EmptyState
        icon="journal-x"
        title="Không tìm thấy đơn đặt phòng"
        action={
          <Link href="/trips" className="btn btn-dark">
            Xem chuyến đi của tôi
          </Link>
        }
      >
        Mã đơn không đúng hoặc đơn này không thuộc tài khoản của bạn.
      </EmptyState>
    </div>
  );

  // Đơn của người khác: báo "không tìm thấy" như mã sai, không để lộ là đơn có tồn tại
  if (!isAdmin && linksQuery.isSuccess && !link) return notFound;
  if (linksQuery.isError) {
    return (
      <div className="container py-5">
        <ErrorState message="Chưa tải được danh sách đơn của bạn." onRetry={linksQuery.refetch} />
      </div>
    );
  }
  if (bookingQuery.isError && !booking) {
    const error = bookingQuery.error as AppError;
    if (error.status === 400 || error.status === 404) return notFound;
    return (
      <div className="container py-5">
        <ErrorState message={`Chưa tải được đơn đặt phòng: ${error.message}.`} onRetry={bookingQuery.refetch} />
      </div>
    );
  }
  if (!booking) return <BookingDetailSkeleton />;

  return <BookingDetail booking={booking} link={link} justBooked={justBooked} />;
}

function BookingDetail({ booking, link, justBooked }: { booking: Booking; link?: BookingLink; justBooked: boolean }) {
  const bannerRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (justBooked) bannerRef.current?.focus(); // trình đọc màn hình đọc ngay "Đặt phòng thành công"
  }, [justBooked]);

  const { hotel } = booking;
  const nights = nightsBetween(booking.checkin, booking.checkout);
  const status = STATUS[booking.status] ?? { label: booking.status, className: "" };

  // Sandbox trộn số khách giữa các phòng: ưu tiên số khách đã lưu lúc đặt (Mock API), không có mới dùng của LiteAPI
  const rooms = useMemo(
    () =>
      [...booking.bookedRooms]
        .sort((a, b) => a.occupancy_number - b.occupancy_number)
        .map((r, i) => {
          const saved = link?.occupancies[i];
          const occupancy = saved
            ? { adults: saved.adults, children: saved.childrenAges }
            : { adults: r.adults, children: r.childrenAges ?? [] };
          const guest = r.guests?.[0];
          return {
            key: r.occupancy_number,
            name: hotel.rooms?.find((m) => m.occupancyNumber === r.occupancy_number)?.mappedRoomName || r.roomType.name,
            board: boardLabel(r.boardType, r.boardName),
            guests: guestsLabel([occupancy]),
            guestName: guest ? `${guest.lastName} ${guest.firstName}` : "",
            remarks: guest?.remarks ?? "",
          };
        }),
    [booking.bookedRooms, hotel.rooms, link],
  );
  const price = priceBreakdown(booking.price, booking.bookedRooms.map((r) => r.rate ?? {}));
  const policies = booking.cancellationPolicies;
  const refundable = policies?.refundableTag === "RFN";
  const remarks = [...new Set(rooms.map((r) => r.remarks).filter(Boolean))];

  return (
    <div className="container py-4 py-lg-5">
      {justBooked && (
        <section className={styles.success} aria-labelledby="dat-phong-thanh-cong">
          <i className="bi bi-check-circle" aria-hidden="true" />
          <div>
            <h2 id="dat-phong-thanh-cong" ref={bannerRef} tabIndex={-1}>
              Đặt phòng thành công!
            </h2>
            <p>
              Mã đặt phòng <strong>{booking.bookingId}</strong> · Người đặt {booking.holder.email}
            </p>
          </div>
          <Link href="/trips" className="btn btn-dark">
            Xem chuyến đi
          </Link>
        </section>
      )}

      <div className={styles.titleRow}>
        <h1 className={styles.title}>Chi tiết đặt phòng</h1>
        <span className={`${styles.status} ${status.className}`}>
          {booking.status === "CONFIRMED" && <i className="bi bi-check2 me-1" aria-hidden="true" />}
          {status.label}
        </span>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={`${styles.card} ${styles.hotel}`} aria-label="Khách sạn">
            <SafeImage src={hotel.thumbnail} alt="" width={160} height={120} sizes="160px" className={styles.photo} />
            <div className={styles.hotelInfo}>
              <h2 className={styles.cardTitle}>
                <Link href={`/hotels/${encodeURIComponent(hotel.hotelId)}`}>{hotel.name}</Link>
              </h2>
              {hotel.starRating ? <StarRating stars={hotel.starRating} /> : null}
              {hotel.address && <span className={styles.muted}>{hotel.address}</span>}
              <strong>
                <i className="bi bi-calendar3 me-2" aria-hidden="true" />
                {formatDateWithWeekday(booking.checkin)} — {formatDateWithWeekday(booking.checkout)} · {nights} đêm
              </strong>
              {hotel.checkinCheckoutTimes && (
                <span className={styles.muted}>
                  Nhận phòng từ {to24h(hotel.checkinCheckoutTimes.checkin_start)} · Trả phòng trước {to24h(hotel.checkinCheckoutTimes.checkout)}
                </span>
              )}
            </div>
          </section>

          <section className={styles.card} aria-labelledby="don-phong">
            <h2 id="don-phong" className={styles.cardTitle}>
              Phòng
            </h2>
            <ul className={styles.rooms}>
              {rooms.map((r, i) => (
                <li key={r.key}>
                  <strong>
                    {rooms.length > 1 && `Phòng ${i + 1}: `}
                    {r.name}
                  </strong>
                  <span>
                    {r.guests} · {r.board}
                  </span>
                  {r.guestName && <span className={styles.muted}>Khách: {r.guestName}</span>}
                </li>
              ))}
            </ul>
            {booking.hotelConfirmationCode && <p className={styles.muted}>Mã xác nhận của khách sạn: {booking.hotelConfirmationCode}</p>}
          </section>

          <section className={styles.card} aria-labelledby="don-huy">
            <h2 id="don-huy" className={styles.cardTitle}>
              Chính sách huỷ
            </h2>
            <CancelTimeline refundable={refundable} steps={cancelSteps(policies?.cancelPolicyInfos ?? [])} />
          </section>

          <section className={styles.card} aria-labelledby="don-nguoi-dat">
            <h2 id="don-nguoi-dat" className={styles.cardTitle}>
              Thông tin người đặt
            </h2>
            <dl className={styles.facts}>
              <div>
                <dt>Người đặt</dt>
                <dd>
                  {booking.holder.lastName} {booking.holder.firstName}
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{booking.holder.email}</dd>
              </div>
              <div>
                <dt>Số điện thoại</dt>
                <dd>{booking.holder.phone}</dd>
              </div>
              {remarks.length > 0 && (
                <div>
                  <dt>Yêu cầu đặc biệt</dt>
                  <dd>{remarks.join(" · ")}</dd>
                </div>
              )}
            </dl>
          </section>
        </div>

        <aside className={styles.card} aria-labelledby="don-thanh-toan">
          <h2 id="don-thanh-toan" className={styles.cardTitle}>
            Thanh toán
          </h2>
          <dl className={styles.price}>
            <div>
              <dt>Giá phòng ({nights} đêm)</dt>
              <dd>{formatPrice(price.room)}</dd>
            </div>
            {price.taxes > 0 && (
              <div>
                <dt>Thuế và phí</dt>
                <dd>{formatPrice(price.taxes)}</dd>
              </div>
            )}
            <div className={styles.total}>
              <dt>Tổng cộng</dt>
              <dd>{formatPrice(price.total)}</dd>
            </div>
          </dl>
          {price.payAtHotel > 0 && <p className={styles.muted}>Chưa gồm {formatPrice(price.payAtHotel)} thuế, phí trả tại khách sạn.</p>}
          <p className={styles.muted}>
            Thẻ tín dụng (giả lập){booking.sandbox ? " · Đơn thử nghiệm, không trừ tiền thật" : ""}
          </p>
          <p className={styles.muted}>Mã đặt phòng: {booking.bookingId}</p>
        </aside>
      </div>
    </div>
  );
}

export function BookingDetailSkeleton() {
  return (
    <div className="container py-4 py-lg-5" aria-busy="true">
      <p className="visually-hidden" role="status">
        Đang tải đơn đặt phòng…
      </p>
      <Skeleton height={40} width="45%" className="mb-4" />
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.card}>
            <Skeleton height={120} />
          </div>
          <div className={styles.card}>
            <Skeleton height={20} width="30%" />
            <Skeleton height={16} width="60%" className="mt-3" />
          </div>
        </div>
        <div className={styles.card}>
          <Skeleton height={20} width="40%" />
          <Skeleton height={32} className="mt-3" />
        </div>
      </div>
    </div>
  );
}
