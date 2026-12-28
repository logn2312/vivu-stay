"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { use, useEffect, useMemo } from "react";
import { browser } from "react-dom";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Skeleton from "@/components/common/Skeleton";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { todayISO } from "@/lib/date";
import { sortTrips, TRIP_TABS, tripTab, type TripTab } from "@/lib/trips";
import { useGetMyBookingsQuery, useGetMyReviewsQuery } from "@/services/appApi";
import { useGetBookingsQuery } from "@/services/liteApi";
import type { AppError } from "@/types/app";
import type { Booking } from "@/types/lite";
import TripCard from "./TripCard";
import styles from "./Trips.module.scss";

const EMPTY: Record<TripTab, { icon: string; title: string; text: string }> = {
  upcoming: { icon: "suitcase-lg", title: "Chưa có chuyến đi sắp tới", text: "Tìm khách sạn cho chuyến đi tiếp theo của bạn." },
  completed: { icon: "check2-circle", title: "Chưa có chuyến đi đã hoàn thành", text: "Đơn sẽ chuyển sang đây sau ngày trả phòng." },
  cancelled: { icon: "x-circle", title: "Không có đơn đã huỷ", text: "Các đơn bạn huỷ sẽ hiện ở đây kèm số tiền được hoàn." },
};

function parseTab(value: string | null): TripTab {
  return TRIP_TABS.some((t) => t.id === value) ? (value as TripTab) : "upcoming";
}

// /trips: Mock API cho biết đơn nào của tài khoản này, LiteAPI cho chi tiết từng đơn (mục 7.5 báo cáo)
export default function TripsView() {
  use(browser("Chuyến đi cần phiên đăng nhập trong localStorage"));
  const { ready } = useRequireAuth();
  const tab = parseTab(useSearchParams().get("tab"));

  const linksQuery = useGetMyBookingsQuery(ready ? undefined : skipToken);
  const links = linksQuery.data;
  // Sắp xếp mã trước khi gọi: cùng danh sách đơn thì dùng lại cache, không phụ thuộc thứ tự
  const ids = useMemo(() => (links ?? []).map((l) => l.bookingId).sort(), [links]);
  const bookingsQuery = useGetBookingsQuery(ids.length ? ids : skipToken);
  const reviewsQuery = useGetMyReviewsQuery(ready ? undefined : skipToken);

  const today = todayISO(); // trang chỉ render trên trình duyệt (use(browser())), "hôm nay" không lọt vào HTML dựng sẵn
  const groups = useMemo(() => {
    const result: Record<TripTab, Booking[]> = { upcoming: [], completed: [], cancelled: [] };
    for (const b of bookingsQuery.data?.bookings ?? []) result[tripTab(b, today)].push(b);
    return result;
  }, [bookingsQuery.data, today]);

  useEffect(() => {
    document.title = "Chuyến đi của tôi | Vivu Stay";
  }, []);

  if (!ready || linksQuery.isLoading || (ids.length > 0 && bookingsQuery.isLoading)) return <TripsSkeleton />;

  const header = <h1 className={styles.title}>Chuyến đi của tôi</h1>;

  if (linksQuery.isError || bookingsQuery.isError) {
    const error = (linksQuery.error ?? bookingsQuery.error) as AppError;
    return (
      <div className="container py-4 py-lg-5">
        {header}
        <ErrorState
          message={`Chưa tải được chuyến đi: ${error.message}.`}
          onRetry={linksQuery.isError ? linksQuery.refetch : bookingsQuery.refetch}
        />
      </div>
    );
  }

  if (ids.length === 0) {
    return (
      <div className="container py-4 py-lg-5">
        {header}
        <EmptyState
          icon="suitcase-lg"
          title="Bạn chưa đặt phòng nào"
          action={
            <Link href="/" className="btn btn-dark">
              Tìm khách sạn
            </Link>
          }
        >
          Đặt phòng xong, đơn sẽ hiện ở đây để bạn xem lại, sửa thông tin khách hoặc huỷ.
        </EmptyState>
      </div>
    );
  }

  const linkById = new Map((links ?? []).map((l) => [l.bookingId, l]));
  const reviewByBooking = new Map((reviewsQuery.data ?? []).map((r) => [r.bookingId, r]));
  const list = sortTrips(groups[tab], tab);
  const failed = bookingsQuery.data?.failed ?? [];
  const empty = EMPTY[tab];

  return (
    <div className="container py-4 py-lg-5">
      {header}

      <nav aria-label="Lọc chuyến đi" className={styles.tabs}>
        <ul>
          {TRIP_TABS.map((t) => (
            <li key={t.id}>
              {/* Link thay vì nút: tab nằm trên URL, gửi link hay tải lại vẫn đúng tab */}
              <Link
                href={t.id === "upcoming" ? "/trips" : `/trips?tab=${t.id}`}
                replace
                scroll={false}
                aria-current={t.id === tab ? "page" : undefined}
                className={t.id === tab ? styles.active : undefined}
              >
                {t.label} ({groups[t.id].length})
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {failed.length > 0 && (
        <div className="alert alert-warning d-flex flex-wrap align-items-center gap-2" role="status">
          <i className="bi bi-exclamation-triangle" aria-hidden="true" />
          <span className="flex-grow-1">Chưa tải được {failed.length} đơn từ hệ thống đặt phòng.</span>
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={bookingsQuery.refetch} disabled={bookingsQuery.isFetching}>
            Thử lại
          </button>
        </div>
      )}

      {list.length === 0 ? (
        <EmptyState
          icon={empty.icon}
          title={empty.title}
          action={
            tab === "upcoming" ? (
              <Link href="/" className="btn btn-dark">
                Tìm khách sạn
              </Link>
            ) : undefined
          }
        >
          {empty.text}
        </EmptyState>
      ) : (
        <ul className={styles.list}>
          {list.map((booking, index) => (
            <li key={booking.bookingId}>
              <TripCard
                booking={booking}
                link={linkById.get(booking.bookingId)}
                review={reviewByBooking.get(booking.bookingId)}
                tab={tab}
                today={today}
                eager={index < 2}
              />
            </li>
          ))}
        </ul>
      )}

      <p className={styles.note}>Danh sách đơn gắn với tài khoản của bạn; chi tiết từng đơn lấy trực tiếp từ hệ thống đặt phòng.</p>
    </div>
  );
}

export function TripsSkeleton() {
  return (
    <div className="container py-4 py-lg-5" aria-busy="true">
      <p className="visually-hidden" role="status">
        Đang tải chuyến đi…
      </p>
      <Skeleton height={40} width="40%" className="mb-4" />
      <Skeleton height={40} width="60%" className="mb-4" />
      <div className="d-grid gap-3">
        {[0, 1].map((i) => (
          <Skeleton key={i} height={148} />
        ))}
      </div>
    </div>
  );
}
