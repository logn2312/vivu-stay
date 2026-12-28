"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { use, useEffect, useMemo } from "react";
import { browser } from "react-dom";
import EmptyState from "@/components/common/EmptyState";
import ScoreBadge from "@/components/common/ScoreBadge";
import ErrorState from "@/components/common/ErrorState";
import Skeleton from "@/components/common/Skeleton";
import StarRating from "@/components/common/StarRating";
import WishlistButton from "@/components/hotel/WishlistButton";
import { useGuestNationality } from "@/hooks/useGuestNationality";
import { useSearchParamsState } from "@/hooks/useSearchParamsState";
import { useSlowLoading } from "@/hooks/useSlowLoading";
import { cityLabel } from "@/lib/cityNames";
import { nightsBetween } from "@/lib/date";
import { formatNumber, formatPrice, formatScore, scoreLabel } from "@/lib/format";
import { addRecentlyViewed } from "@/lib/recentlyViewed";
import { groupRooms, type RoomGroup, type RoomOption } from "@/lib/rooms";
import { fromSearchParams, guestsLabel, STAY_KEYS, stayLabel, toSearchParams } from "@/lib/searchParams";
import { searchSchema, type SearchDraft } from "@/schemas/search";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useGetHotelQuery, useGetHotelRatesQuery } from "@/services/liteApi";
import { offerSelected } from "@/store/checkoutSlice";
import { useAppDispatch } from "@/store/hooks";
import type { AppError } from "@/types/app";
import HotelGallery from "./HotelGallery";
import HotelLocation from "./HotelLocation";
import HotelOverview from "./HotelOverview";
import HotelPolicies from "./HotelPolicies";
import ReviewSection from "./ReviewSection";
import RoomRates from "./RoomRates";
import styles from "./HotelDetail.module.scss";

const ROOMS_ID = "phong-trong";
const MAP_ID = "vi-tri";

export default function HotelDetailView() {
  // Ngày mặc định cần "hôm nay", yêu thích và đã xem gần đây nằm ở localStorage: chỉ render trên trình duyệt
  use(browser("Trang khách sạn phụ thuộc ngày hôm nay và localStorage"));

  const { id } = useParams<{ id: string }>();
  const hotelId = decodeURIComponent(id);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [params, update] = useSearchParamsState();
  const { data: destinations } = useGetDestinationsQuery();

  // 1. Thông tin khách sạn (ảnh, mô tả, phòng, chính sách)
  const hotelQuery = useGetHotelQuery(hotelId);
  const hotel = hotelQuery.currentData;

  // 2. Ngày và số khách lấy từ URL (link từ trang tìm kiếm mang theo); thiếu thì lấy mặc định
  const stayQuery = useMemo(() => {
    const p = new URLSearchParams();
    for (const key of STAY_KEYS) {
      const value = params.get(key);
      if (value !== null) p.set(key, value);
    }
    return p.toString();
  }, [params]);
  const draft = useMemo(() => fromSearchParams(new URLSearchParams(stayQuery)), [stayQuery]);
  // searchSchema bắt buộc có điểm đến; ở đây khách sạn đã chọn sẵn nên điền tạm cho qua bước kiểm tra
  const city = params.get("city") || hotel?.city || "";
  const parsed = searchSchema.safeParse({ ...draft, city: city || hotelId });
  const criteria = parsed.success ? parsed.data : null;

  // 3. Giá mọi phòng: gọi song song với bước 1, không phải chờ thông tin khách sạn
  const guestNationality = useGuestNationality();
  const ratesArgs = criteria
    ? {
        hotelId,
        guestNationality,
        checkin: criteria.checkin,
        checkout: criteria.checkout,
        occupancies: criteria.rooms.map((r) => (r.children.length ? { adults: r.adults, children: r.children } : { adults: r.adults })),
      }
    : skipToken;
  const rates = useGetHotelRatesQuery(ratesArgs);
  const groups = useMemo(() => groupRooms(rates.currentData ?? undefined, hotel?.rooms ?? []), [rates.currentData, hotel?.rooms]);
  const ratesLoading = rates.isFetching && rates.currentData === undefined;
  const ratesError = rates.isError && rates.currentData === undefined ? (rates.error as AppError).message : null;
  const slow = useSlowLoading(ratesLoading, JSON.stringify(ratesArgs));
  const minPrice = groups[0]?.minPrice;

  // Lưu "Đã xem gần đây" (trang chủ) khi đã có thông tin khách sạn
  useEffect(() => {
    if (!hotel) return;
    addRecentlyViewed({
      id: hotel.id,
      name: hotel.name,
      city: hotel.city,
      stars: hotel.starRating,
      rating: hotel.rating,
      reviewCount: hotel.reviewCount,
      main_photo: hotel.main_photo,
    });
  }, [hotel]);

  // Tiêu đề tab theo tên khách sạn (metadata của page.tsx là tiêu đề chung lúc build)
  useEffect(() => {
    if (hotel) document.title = `${hotel.name} | Vivu Stay`;
  }, [hotel]);

  function changeStay(next: SearchDraft) {
    // Đổi ngày như một lần tìm mới: push để bấm Quay lại về được ngày cũ
    const p = new URLSearchParams(toSearchParams({ ...next, city: city || hotelId, rooms: next.rooms.map((r) => ({ ...r, children: r.children.filter((a) => a !== null) })) }));
    update(Object.fromEntries(STAY_KEYS.map((key) => [key, p.get(key)])), { history: "push" });
  }

  function book(_group: RoomGroup, option: RoomOption) {
    // Nhớ lựa chọn để trang đặt phòng so với giá giữ được (prebook) và báo nếu giá đã đổi
    dispatch(
      offerSelected({
        offerId: option.offerId,
        hotelId,
        price: option.price,
        boardType: option.boardType,
        refundable: option.cancel.refundable,
      }),
    );
    // offerId vẫn nằm trên URL: tải lại trang, hay chưa đăng nhập phải qua /login rồi quay lại, vẫn giữ đúng phòng đã chọn
    const p = new URLSearchParams(stayQuery);
    p.set("hotelId", hotelId);
    p.set("offerId", option.offerId);
    router.push(`/checkout?${p.toString()}`);
  }

  if (hotelQuery.isError && !hotel) {
    const error = hotelQuery.error as AppError;
    // LiteAPI trả 400 cho mã không có (4002: sai định dạng, 4015: không có trong dữ liệu)
    if (error.status === 400 || error.status === 404) {
      return (
        <div className="container py-5">
          <EmptyState
            icon="building-x"
            title="Không tìm thấy khách sạn"
            action={
              <Link href="/" className="btn btn-primary">
                Về trang chủ
              </Link>
            }
          >
            Khách sạn này không còn trên Vivu Stay hoặc đường dẫn bị sai.
          </EmptyState>
        </div>
      );
    }
    return (
      <div className="container py-5">
        <ErrorState message={error.message} onRetry={hotelQuery.refetch} />
      </div>
    );
  }

  if (!hotel) return <HotelDetailSkeleton />;

  const cityName = cityLabel(hotel.city, destinations);
  const searchHref = `/search?${new URLSearchParams({ city: hotel.city, ...Object.fromEntries(new URLSearchParams(stayQuery)) }).toString()}`;
  const nights = criteria ? nightsBetween(criteria.checkin, criteria.checkout) : 0;
  const label = criteria ? stayLabel(criteria) : "";
  const priceText = ratesLoading ? null : minPrice !== undefined ? formatPrice(minPrice) : criteria && !ratesError ? "Hết phòng" : "—";

  return (
    <div className={`container py-4 ${styles.page}`}>
      <nav aria-label="Đường dẫn">
        <ol className={`breadcrumb ${styles.breadcrumb}`}>
          <li className="breadcrumb-item">
            <Link href="/">Trang chủ</Link>
          </li>
          <li className="breadcrumb-item">
            <Link href={searchHref}>{cityName}</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {hotel.name}
          </li>
        </ol>
      </nav>

      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {hotel.name} <StarRating stars={hotel.starRating} />
          </h1>
          <p className={styles.address}>
            <i className="bi bi-geo-alt" aria-hidden="true" /> {[hotel.address, cityName].filter(Boolean).join(", ")}
            <a href={`#${MAP_ID}`} className="ms-2 fw-semibold">
              Xem trên bản đồ
            </a>
          </p>
          <p className={styles.mobileScore}>
            <ScoreBadge score={hotel.rating} reviewCount={hotel.reviewCount} />
          </p>
        </div>
        <div className={styles.headerActions}>
          <WishlistButton hotelId={hotel.id} hotelName={hotel.name} />
          <a href={`#${ROOMS_ID}`} className="btn btn-primary d-none d-lg-inline-block">
            Chọn phòng
          </a>
        </div>
      </header>

      <HotelGallery name={hotel.name} images={hotel.hotelImages ?? []} />

      <div className={styles.layout}>
        <div>
          <HotelOverview hotel={hotel} />
        </div>
        <aside className={styles.summary} aria-label="Điểm và giá">
          {hotel.rating > 0 && (
            <p className={styles.bigScore}>
              <b aria-label={`Điểm ${formatScore(hotel.rating)} trên 10`}>{formatScore(hotel.rating)}</b>
              <span>
                <strong>{scoreLabel(hotel.rating)}</strong>
                <small>{formatNumber(hotel.reviewCount)} đánh giá</small>
              </span>
            </p>
          )}
          <div className={styles.summaryPrice} aria-live="polite">
            <small>Giá từ</small>
            {priceText === null ? <Skeleton width={160} height={32} /> : <strong>{priceText}</strong>}
            {label && <small>cho {label}</small>}
          </div>
          <a href={`#${ROOMS_ID}`} className="btn btn-primary w-100">
            Xem phòng trống
          </a>
        </aside>
      </div>

      <RoomRates
        sectionId={ROOMS_ID}
        city={city || hotelId}
        draft={draft}
        criteria={criteria}
        invalidMessage={parsed.error?.issues[0]?.message}
        stayLabel={label}
        guestsLabel={criteria ? guestsLabel(criteria.rooms) : ""}
        nights={nights}
        groups={groups}
        loading={ratesLoading || (!!criteria && hotelQuery.isFetching && !hotel)}
        slow={slow}
        error={ratesError}
        onRetry={rates.refetch}
        onStayChange={changeStay}
        onBook={book}
      />

      <ReviewSection hotel={hotel} />
      <HotelPolicies hotel={hotel} />
      <HotelLocation hotel={hotel} sectionId={MAP_ID} />

      {/* Mobile, tablet: thanh giá cố định ở đáy màn hình */}
      <div className={styles.mobileBar}>
        <div>
          <small>{label ? `Giá từ · ${label}` : "Giá từ"}</small>
          {priceText === null ? <Skeleton width={120} height={22} /> : <strong>{priceText}</strong>}
        </div>
        <a href={`#${ROOMS_ID}`} className="btn btn-primary">
          Chọn phòng
        </a>
      </div>
    </div>
  );
}

// Khung giữ chỗ: lúc prerender và lúc đang tải thông tin khách sạn
export function HotelDetailSkeleton() {
  return (
    <div className={`container py-4 ${styles.page}`} aria-busy="true" aria-label="Đang tải thông tin khách sạn">
      <Skeleton width={260} height={14} />
      <Skeleton width="55%" height={34} className="mt-3" />
      <Skeleton width="40%" height={18} className="mt-2 mb-3" />
      <div className={styles.gallery}>
        <div className={styles.galleryMain}>
          <Skeleton height="100%" radius={0} />
        </div>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={styles.galleryThumb}>
            <Skeleton height="100%" radius={0} />
          </div>
        ))}
      </div>
      <div className={styles.layout}>
        <div>
          <Skeleton width={160} height={26} />
          <Skeleton height={16} className="mt-3" />
          <Skeleton height={16} className="mt-2" />
          <Skeleton width="70%" height={16} className="mt-2" />
        </div>
        <Skeleton height={220} radius={16} />
      </div>
    </div>
  );
}
