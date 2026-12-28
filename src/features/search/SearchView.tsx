"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import dynamic from "next/dynamic";
import { use, useEffect, useId, useMemo, useState } from "react";
import { browser } from "react-dom";
import Offcanvas from "react-bootstrap/Offcanvas";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import Skeleton from "@/components/common/Skeleton";
import HotelCard, { HotelCardSkeleton } from "@/components/hotel/HotelCard";
import SearchBar from "@/components/search/SearchBar";
import { useSearchParamsState } from "@/hooks/useSearchParamsState";
import { cityLabel } from "@/lib/cityNames";
import { formatDate, nightsBetween } from "@/lib/date";
import { formatNumber } from "@/lib/format";
import {
  applyFilters,
  countActiveFilters,
  FILTER_PARAMS,
  filterParams,
  PAGE_SIZE,
  parseFilters,
  parsePage,
  parseSort,
  priceRange,
  SORTS,
  type SortKey,
  sortHotels,
} from "@/lib/searchFilters";
import { fromSearchParams } from "@/lib/searchParams";
import { type SearchCriteria, searchSchema } from "@/schemas/search";
import { useGetDestinationsQuery } from "@/services/appApi";
import { type RatesArgs, useGetHotelsQuery, useSearchRatesQuery } from "@/services/liteApi";
import { useAppDispatch } from "@/store/hooks";
import { searchChanged } from "@/store/searchSlice";
import type { AppError } from "@/types/app";
import FilterPanel from "./FilterPanel";
import styles from "./SearchView.module.scss";

// Leaflet đọc window ngay lúc import, nên tải riêng và chỉ trên trình duyệt; chỉ tải khi mở chế độ Bản đồ
const HotelMap = dynamic(() => import("@/components/map/HotelMap"), {
  ssr: false,
  loading: () => <Skeleton height="70vh" radius={16} />,
});

// Tham số tìm kiếm (đổi thì gọi lại LiteAPI); phần còn lại của URL là bộ lọc, sắp xếp, trang
const SEARCH_KEYS = ["city", "checkin", "checkout", "rooms", "adults", "children"];
const SLOW_AFTER_MS = 8000;

function toRatesArgs(c: SearchCriteria, freeCancel: boolean, breakfast: boolean): RatesArgs {
  return {
    cityName: c.city,
    checkin: c.checkin,
    checkout: c.checkout,
    occupancies: c.rooms.map((r) => (r.children.length ? { adults: r.adults, children: r.children } : { adults: r.adults })),
    // Hai bộ lọc này LiteAPI lọc được ngay khi tìm giá, nên gửi lên thay vì lọc trên trình duyệt
    ...(freeCancel && { refundableRatesOnly: true }),
    ...(breakfast && { boardType: "BI" as const }),
  };
}

function stayLabel(c: SearchCriteria) {
  const adults = c.rooms.reduce((sum, r) => sum + r.adults, 0);
  const children = c.rooms.reduce((sum, r) => sum + r.children.length, 0);
  return [
    `${nightsBetween(c.checkin, c.checkout)} đêm`,
    `${adults} người lớn`,
    children > 0 && `${children} trẻ em`,
    c.rooms.length > 1 && `${c.rooms.length} phòng`,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function SearchView() {
  // Ngày mặc định và kiểm tra "từ hôm nay" cần ngày hôm nay: chỉ render trên trình duyệt
  use(browser("Kết quả tìm kiếm phụ thuộc ngày hôm nay và URL"));

  const id = useId();
  const dispatch = useAppDispatch();
  const [params, update] = useSearchParamsState();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { data: destinations } = useGetDestinationsQuery();

  // Chỉ dựng lại bản nháp khi phần tìm kiếm của URL đổi; tích bộ lọc không làm thanh tìm kiếm tạo lại
  const searchKey = useMemo(() => {
    const p = new URLSearchParams();
    for (const key of SEARCH_KEYS) {
      const value = params.get(key);
      if (value !== null) p.set(key, value);
    }
    return p.toString();
  }, [params]);
  const draft = useMemo(() => fromSearchParams(new URLSearchParams(searchKey)), [searchKey]);
  const parsed = searchSchema.safeParse(draft);
  const criteria = parsed.success ? parsed.data : null;

  const filters = useMemo(() => parseFilters(params), [params]);
  const sort = parseSort(params.get("sort"));
  const page = parsePage(params.get("page"));
  const view = params.get("view") === "map" ? "map" : "list";
  const activeCount = countActiveFilters(filters);

  // Nhớ lần tìm này cho thanh tìm kiếm ở các trang khác
  useEffect(() => {
    dispatch(searchChanged(draft));
  }, [dispatch, draft]);

  // 1. Giá + thông tin khách sạn
  const ratesArgs = criteria ? toRatesArgs(criteria, filters.freeCancel, filters.breakfast) : skipToken;
  const rates = useSearchRatesQuery(ratesArgs);
  const hotels = rates.currentData; // currentData: chỉ dữ liệu của đúng tham số đang hỏi, không hiện kết quả cũ

  // 2. Tiện nghi: response tìm giá không có, chỉ lấy thêm khi đang lọc tiện nghi
  const ids = useMemo(() => (hotels ?? []).map((h) => h.id).sort().join(","), [hotels]);
  const needFacilities = filters.facilities.length > 0 && ids !== "";
  const facilityQuery = useGetHotelsQuery(needFacilities ? { hotelIds: ids, limit: hotels?.length } : skipToken);
  const facilityIds = useMemo(
    () => (facilityQuery.currentData ? new Map(facilityQuery.currentData.hotels.map((h) => [h.id, new Set(h.facilityIds ?? [])])) : undefined),
    [facilityQuery.currentData],
  );

  // 3. Lọc, sắp xếp, cắt trang ngay trên trình duyệt
  const results = useMemo(() => (hotels ? sortHotels(applyFilters(hotels, filters, facilityIds), sort) : []), [hotels, filters, facilityIds, sort]);
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageResults = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const range = useMemo(() => priceRange(hotels ?? []), [hotels]);

  const loading = (rates.isFetching && !hotels) || (needFacilities && !facilityQuery.currentData && !facilityQuery.isError);
  const error = (rates.isError && !hotels ? rates.error : facilityQuery.isError ? facilityQuery.error : null) as AppError | null;

  // Tìm giá thường 3–5 giây; quá 8 giây thì báo đang lâu hơn bình thường (mục 9.2 báo cáo)
  const requestKey = JSON.stringify(ratesArgs);
  const [slowKey, setSlowKey] = useState<string | null>(null);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlowKey(requestKey), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [loading, requestKey]);
  const slow = loading && slowKey === requestKey;

  const changeFilters = (patch: Parameters<typeof filterParams>[0]) => update(filterParams(patch));
  const resetFilters = () => update(Object.fromEntries(FILTER_PARAMS.map((k) => [k, null])));
  const city = cityLabel(draft.city, destinations);

  const panelProps = { filters, onChange: changeFilters, onReset: resetFilters, activeCount, range };

  function renderResults() {
    if (!criteria) return null;
    if (error) {
      return <ErrorState message={error.message} onRetry={() => (rates.isError ? rates.refetch() : facilityQuery.refetch())} />;
    }
    if (loading) {
      return (
        <div aria-busy="true">
          <p className={styles.notice} role="status">
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            {slow ? "Đang tải lâu hơn bình thường, vui lòng chờ thêm một chút…" : "Đang tìm giá tốt nhất…"}
          </p>
          {view === "map" ? (
            <Skeleton height="70vh" radius={16} />
          ) : (
            <ul className={styles.list}>
              {Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <HotelCardSkeleton layout="list" />
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
    if (!hotels?.length) {
      return (
        <EmptyState
          icon="calendar-x"
          title="Không còn phòng trống"
          action={
            activeCount > 0 && (
              <button type="button" className="btn btn-outline-dark" onClick={resetFilters}>
                Xoá bộ lọc
              </button>
            )
          }
        >
          {activeCount > 0
            ? "Không có khách sạn nào khớp các lựa chọn này. Thử xoá bộ lọc hoặc đổi ngày."
            : `Chưa tìm thấy phòng ở ${city} cho ngày và số khách đã chọn. Thử đổi ngày hoặc giảm số khách.`}
        </EmptyState>
      );
    }
    if (!results.length) {
      return (
        <EmptyState
          icon="funnel"
          title="Không có khách sạn khớp bộ lọc"
          action={
            <button type="button" className="btn btn-outline-dark" onClick={resetFilters}>
              Xoá bộ lọc
            </button>
          }
        >
          Có {formatNumber(hotels.length)} khách sạn còn phòng nhưng không khớp bộ lọc đang chọn.
        </EmptyState>
      );
    }
    const label = stayLabel(criteria);
    const pagination = (
      <Pagination
        page={currentPage}
        totalPages={totalPages}
        onChange={(p) => update({ page: p > 1 ? String(p) : null }, { history: "push", keepPage: true })}
        label="Phân trang kết quả tìm kiếm"
      />
    );

    // Bản đồ hiện đúng 20 khách sạn của trang đang xem: 171 ghim cùng lúc chồng lên nhau, không đọc được
    if (view === "map") {
      return (
        <>
          <HotelMap hotels={pageResults} query={searchKey} />
          {pagination}
        </>
      );
    }

    return (
      <>
        <ul className={styles.list}>
          {pageResults.map((hotel, index) => (
            <li key={hotel.id}>
              <HotelCard
                hotel={hotel}
                eager={index < 2}
                destinations={destinations}
                layout="list"
                query={searchKey}
                offer={{ price: hotel.price, stayLabel: label, freeCancel: hotel.freeCancel, breakfast: hotel.breakfast }}
              />
            </li>
          ))}
        </ul>
        {pagination}
      </>
    );
  }

  return (
    <div className="container py-4">
      {/* key: URL tìm kiếm đổi thì thanh tìm kiếm tạo lại với giá trị mới */}
      <SearchBar key={searchKey} initial={draft} />

      {!criteria ? (
        <div className="mt-4">
          <h1 className="h3 fw-bold mb-3">Tìm khách sạn</h1>
          {draft.city ? (
            <div className="alert alert-warning" role="alert">
              {parsed.error?.issues[0]?.message ?? "Thông tin tìm kiếm chưa hợp lệ"}. Sửa ở thanh tìm kiếm phía trên rồi bấm Tìm.
            </div>
          ) : (
            <EmptyState icon="geo-alt" title="Bạn muốn đi đâu?">
              Chọn điểm đến, ngày và số khách ở thanh tìm kiếm phía trên.
            </EmptyState>
          )}
        </div>
      ) : (
        <div className={styles.layout}>
          <aside className={styles.sidebar} aria-label="Bộ lọc kết quả">
            <FilterPanel {...panelProps} />
          </aside>

          <section aria-labelledby={`${id}-title`} className={styles.results}>
            <div className={styles.head}>
              <h1 id={`${id}-title`} className={styles.title}>
                Khách sạn ở {city}
              </h1>
              <p className={styles.summary} aria-live="polite">
                {!loading && hotels && <strong>{formatNumber(results.length)} khách sạn còn phòng · </strong>}
                {formatDate(criteria.checkin)} — {formatDate(criteria.checkout)} · {stayLabel(criteria)}
              </p>
            </div>

            <div className={styles.toolbar}>
              <button type="button" className={`btn btn-outline-dark btn-sm ${styles.filterButton}`} onClick={() => setFiltersOpen(true)}>
                <i className="bi bi-sliders me-1" aria-hidden="true" />
                Bộ lọc
                {activeCount > 0 && (
                  <span className="badge text-bg-dark ms-1">
                    {activeCount}
                    <span className="visually-hidden"> đang chọn</span>
                  </span>
                )}
              </button>

              <div className={styles.sort}>
                <label htmlFor={`${id}-sort`} className="small text-body-secondary text-nowrap">
                  Sắp xếp
                </label>
                <select
                  id={`${id}-sort`}
                  className="form-select form-select-sm"
                  value={sort}
                  onChange={(e) => update({ sort: e.target.value === "recommended" ? null : e.target.value })}
                >
                  {(Object.entries(SORTS) as [SortKey, string][]).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="btn-group btn-group-sm" role="group" aria-label="Chế độ xem">
                {(["list", "map"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`btn ${view === v ? "btn-dark" : "btn-outline-dark"}`}
                    aria-pressed={view === v}
                    onClick={() => update({ view: v === "map" ? "map" : null }, { history: "push", keepPage: true })}
                  >
                    <i className={`bi ${v === "map" ? "bi-map" : "bi-list-ul"} me-1`} aria-hidden="true" />
                    {v === "map" ? "Bản đồ" : "Danh sách"}
                  </button>
                ))}
              </div>
            </div>

            {renderResults()}
          </section>
        </div>
      )}

      {/* Mobile, tablet: bộ lọc trong ngăn kéo trượt từ trái */}
      <Offcanvas show={filtersOpen} onHide={() => setFiltersOpen(false)} placement="start" aria-labelledby={`${id}-filters`}>
        <Offcanvas.Header closeButton closeLabel="Đóng bộ lọc">
          <Offcanvas.Title id={`${id}-filters`}>Bộ lọc</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <FilterPanel {...panelProps} hideTitle />
        </Offcanvas.Body>
        <div className="p-3 border-top">
          <button type="button" className="btn btn-primary w-100" onClick={() => setFiltersOpen(false)}>
            {loading ? "Đang tìm…" : `Xem ${formatNumber(results.length)} khách sạn`}
          </button>
        </div>
      </Offcanvas>
    </div>
  );
}

// Khung giữ chỗ lúc prerender, gần đúng hình dạng trang thật để không bị nhảy
export function SearchViewSkeleton() {
  return (
    <div className="container py-4" aria-busy="true" aria-label="Đang tải kết quả tìm kiếm">
      <Skeleton height={80} radius={24} />
      <div className={styles.layout}>
        <div className={styles.sidebar}>
          <Skeleton height={420} radius={16} />
        </div>
        <div className={styles.results}>
          <Skeleton width="60%" height={32} />
          <Skeleton width="45%" height={18} className="mt-2 mb-4" />
          <ul className={styles.list}>
            {Array.from({ length: 3 }, (_, i) => (
              <li key={i}>
                <HotelCardSkeleton layout="list" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
