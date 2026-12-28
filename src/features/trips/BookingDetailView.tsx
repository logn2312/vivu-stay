"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { browser } from "react-dom";
import { toast } from "sonner";
import BookingStatusBadge from "@/components/booking/BookingStatusBadge";
import CancelTimeline from "@/components/booking/CancelTimeline";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import SafeImage from "@/components/common/SafeImage";
import Skeleton from "@/components/common/Skeleton";
import StarRating from "@/components/common/StarRating";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { cancelSteps, priceBreakdown } from "@/lib/checkout";
import { formatDateWithWeekday, formatMonthYear, nightsBetween, to24h, todayISO } from "@/lib/date";
import { formatPrice, scoreLabel } from "@/lib/format";
import { boardLabel } from "@/lib/rooms";
import { guestsLabel } from "@/lib/searchParams";
import { canChangeBooking, canReview, cancelOutcome } from "@/lib/trips";
import { useDeleteReviewMutation, useGetMyBookingsQuery, useGetMyReviewsQuery } from "@/services/appApi";
import { useGetBookingQuery } from "@/services/liteApi";
import { selectConfirmedBookingId } from "@/store/checkoutSlice";
import { useAppSelector } from "@/store/hooks";
import type { AppError, BookingLink, Review } from "@/types/app";
import type { Booking } from "@/types/lite";
import AmendGuestsModal from "./AmendGuestsModal";
import CancelBookingDialog from "./CancelBookingDialog";
import ReviewFormModal from "./ReviewFormModal";
import styles from "./BookingDetail.module.scss";

// /trips/[bookingId]: trang "Đặt phòng thành công" ngay sau khi đặt, và trang chi tiết đơn (mục 7.6 báo cáo):
// huỷ đơn kèm phí dự kiến, sửa thông tin khách, viết đánh giá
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
  const owner = link !== undefined; // admin xem đơn của người khác: không có link, không hiện nút huỷ / sửa / đánh giá
  const today = todayISO();
  const changeable = owner && canChangeBooking(booking, today);
  const reviewable = owner && canReview(booking, link);
  const outcome = cancelOutcome(booking);
  const [cancelOpenedAt, setCancelOpenedAt] = useState<Date | null>(null);
  const [amendOpen, setAmendOpen] = useState(false);
  useEffect(() => {
    if (justBooked) bannerRef.current?.focus(); // trình đọc màn hình đọc ngay "Đặt phòng thành công"
  }, [justBooked]);

  const { hotel } = booking;
  const nights = nightsBetween(booking.checkin, booking.checkout);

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
        <BookingStatusBadge status={booking.status} />
      </div>

      {outcome && (
        <div className={styles.cancelled} role="status">
          <i className="bi bi-x-circle" aria-hidden="true" />
          <p>
            Đơn đã huỷ{outcome.at ? ` lúc ${outcome.at.time} ngày ${outcome.at.date}` : ""}. Hoàn lại <strong>{formatPrice(outcome.refund)}</strong>
            {outcome.fee > 0 && (
              <>
                , phí huỷ <strong>{formatPrice(outcome.fee)}</strong>
              </>
            )}
            .
          </p>
        </div>
      )}

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={`${styles.card} ${styles.hotel}`} aria-label="Khách sạn">
            <SafeImage src={hotel.thumbnail} alt="" width={160} height={120} sizes="160px" loading="eager" className={styles.photo} />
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

          {reviewable && <MyReviewSection booking={booking} />}
        </div>

        <aside className={styles.side}>
        <section className={styles.card} aria-labelledby="don-thanh-toan">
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
        </section>

        {changeable && (
          <section className={styles.card} aria-labelledby="don-thay-doi">
            <h2 id="don-thay-doi" className={styles.cardTitle}>
              Cần thay đổi?
            </h2>
            <div className={styles.changeActions}>
              <button type="button" className="btn btn-outline-dark" onClick={() => setAmendOpen(true)}>
                <i className="bi bi-pencil me-2" aria-hidden="true" />
                Sửa thông tin khách
              </button>
              {/* Ghi thời điểm bấm ở đây (hàm xử lý sự kiện), hộp thoại tính phí huỷ theo thời điểm này */}
              <button type="button" className="btn btn-outline-danger" onClick={() => setCancelOpenedAt(new Date())}>
                <i className="bi bi-x-lg me-2" aria-hidden="true" />
                Huỷ đặt phòng
              </button>
            </div>
          </section>
        )}
        </aside>
      </div>

      {changeable && (
        <>
          <CancelBookingDialog booking={booking} openedAt={cancelOpenedAt} onClose={() => setCancelOpenedAt(null)} />
          <AmendGuestsModal booking={booking} roomNames={rooms.map((r) => r.name)} show={amendOpen} onClose={() => setAmendOpen(false)} />
        </>
      )}
    </div>
  );
}

// "Đánh giá của bạn": chưa có thì nút Viết đánh giá; có rồi thì hiện kèm Sửa / Xoá
function MyReviewSection({ booking }: { booking: Booking }) {
  const reviewsQuery = useGetMyReviewsQuery();
  const review = reviewsQuery.data?.find((r) => r.bookingId === booking.bookingId);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteReview, deleteState] = useDeleteReviewMutation();

  async function confirmDelete(target: Review) {
    try {
      await deleteReview({ id: target.id, hotelId: target.hotelId }).unwrap();
      toast.success("Đã xoá đánh giá");
      setDeleteOpen(false);
    } catch (e) {
      toast.error(`Chưa xoá được: ${(e as AppError).message}`);
    }
  }

  return (
    <section className={styles.card} id="danh-gia" aria-labelledby="don-danh-gia">
      <h2 id="don-danh-gia" className={styles.cardTitle}>
        Đánh giá của bạn
      </h2>
      {reviewsQuery.isLoading ? (
        <Skeleton height={60} />
      ) : reviewsQuery.isError ? (
        <ErrorState message="Chưa tải được đánh giá của bạn." onRetry={reviewsQuery.refetch} />
      ) : review ? (
        <div className={styles.myReview}>
          <div className={styles.myReviewHead}>
            <span className={styles.myScore}>{review.score}</span>
            <div>
              <strong>{review.headline}</strong>
              <span className={styles.muted}>
                {scoreLabel(review.score)} · {formatMonthYear(review.createdAt)}
                {review.updatedAt ? " · đã sửa" : ""}
              </span>
            </div>
          </div>
          {review.pros && (
            <p>
              <i className="bi bi-emoji-smile text-success me-2" aria-hidden="true" />
              <span className="visually-hidden">Hài lòng: </span>
              {review.pros}
            </p>
          )}
          {review.cons && (
            <p>
              <i className="bi bi-emoji-frown text-danger me-2" aria-hidden="true" />
              <span className="visually-hidden">Chưa hài lòng: </span>
              {review.cons}
            </p>
          )}
          {review.hidden && (
            <p className="alert alert-warning py-2 mb-0">Đánh giá đang bị quản trị viên ẩn nên chưa hiện ở trang khách sạn.</p>
          )}
          <div className={styles.reviewActions}>
            <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setFormOpen(true)}>
              Sửa
            </button>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setDeleteOpen(true)}>
              Xoá
            </button>
          </div>
          <ConfirmDialog
            show={deleteOpen}
            title="Xoá đánh giá?"
            confirmLabel="Xoá đánh giá"
            pendingLabel="Đang xoá…"
            danger
            pending={deleteState.isLoading}
            onConfirm={() => confirmDelete(review)}
            onCancel={() => setDeleteOpen(false)}
          >
            Đánh giá sẽ biến mất khỏi trang khách sạn. Bạn có thể viết lại sau.
          </ConfirmDialog>
        </div>
      ) : (
        <div className={styles.reviewPrompt}>
          <p className="mb-0">Chia sẻ trải nghiệm của bạn tại {booking.hotel.name} để giúp những khách sau.</p>
          <button type="button" className="btn btn-dark" onClick={() => setFormOpen(true)}>
            <i className="bi bi-star me-2" aria-hidden="true" />
            Viết đánh giá
          </button>
        </div>
      )}
      <ReviewFormModal bookingId={booking.bookingId} hotelName={booking.hotel.name} review={review} show={formOpen} onClose={() => setFormOpen(false)} />
    </section>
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
