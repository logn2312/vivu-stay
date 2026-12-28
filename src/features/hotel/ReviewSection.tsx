"use client";

import { useId, useState } from "react";
import Modal from "react-bootstrap/Modal";
import Avatar from "@/components/common/Avatar";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import Skeleton from "@/components/common/Skeleton";
import { formatMonthYear } from "@/lib/date";
import { formatNumber, formatScore, scoreLabel } from "@/lib/format";
import { categoryLabel, countryName, langTag, travellerType } from "@/lib/reviews";
import { useGetHotelReviewsQuery } from "@/services/appApi";
import { useGetReviewsQuery } from "@/services/liteApi";
import type { PublicReview } from "@/types/app";
import type { HotelDetail, LiteReview } from "@/types/lite";
import styles from "./HotelDetail.module.scss";

const PAGE_SIZE = 10;
const PREVIEW = 4;

// Hai nguồn đánh giá hiện cùng một kiểu thẻ
interface ReviewView {
  key: string;
  name: string;
  avatar?: string;
  meta: string; // "Việt Nam · Cặp đôi · Tháng 12/2026"
  score: number;
  headline: string;
  pros: string;
  cons: string;
  lang?: string;
  vivu: boolean;
}

function fromLite(r: LiteReview): ReviewView {
  return {
    key: `lite-${r.reviewId}`,
    name: r.name || "Khách",
    meta: [countryName(r.country), travellerType(r.type), formatMonthYear(r.date)].filter(Boolean).join(" · "),
    score: r.averageScore,
    headline: r.headline,
    pros: r.pros,
    cons: r.cons,
    lang: r.language ? langTag(r.language) : undefined,
    vivu: false,
  };
}

function fromVivu(r: PublicReview): ReviewView {
  return {
    key: `vivu-${r.id}`,
    name: r.author.fullName,
    avatar: r.author.avatar,
    meta: [countryName(r.author.nationality), formatMonthYear(r.createdAt)].filter(Boolean).join(" · "),
    score: r.score,
    headline: r.headline,
    pros: r.pros,
    cons: r.cons,
    lang: "vi",
    vivu: true,
  };
}

const hasText = (r: ReviewView) => Boolean(r.headline || r.pros || r.cons);

function ReviewCard({ review }: { review: ReviewView }) {
  return (
    <article className={styles.review}>
      <header className={styles.reviewHead}>
        <Avatar name={review.name} src={review.avatar} size={40} />
        <div>
          <strong>{review.name}</strong>
          <small>{review.meta}</small>
        </div>
        {review.vivu && <span className={styles.vivuBadge}>Khách Vivu Stay</span>}
        <b className={styles.reviewScore} aria-label={`${formatScore(review.score)} trên 10 điểm`}>
          {formatScore(review.score)}
        </b>
      </header>
      {/* lang: khách viết bằng nhiều thứ tiếng; trình đọc màn hình đọc đúng giọng */}
      <div lang={review.lang}>
        {review.headline && <h3 className={styles.reviewTitle}>{review.headline}</h3>}
        {review.pros && (
          <p className={styles.pro}>
            <i className="bi bi-plus-circle" aria-hidden="true" />
            <span className="visually-hidden">Hài lòng: </span>
            {review.pros}
          </p>
        )}
        {review.cons && (
          <p className={styles.con}>
            <i className="bi bi-dash-circle" aria-hidden="true" />
            <span className="visually-hidden">Chưa hài lòng: </span>
            {review.cons}
          </p>
        )}
        {!hasText(review) && <p className="small text-body-secondary mb-0" lang="vi">Khách chỉ chấm điểm, không để lại nhận xét.</p>}
      </div>
    </article>
  );
}

// Tất cả đánh giá LiteAPI, 10 cái mỗi trang (limit + offset). Đánh giá Vivu Stay ở đầu trang 1
function AllReviews({ hotelId, vivu }: { hotelId: string; vivu: ReviewView[] }) {
  const [page, setPage] = useState(1);
  const { currentData, isFetching, isError, refetch } = useGetReviewsQuery({ hotelId, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE });
  const totalPages = Math.ceil((currentData?.total ?? 0) / PAGE_SIZE);

  if (isError) return <ErrorState message="Chưa tải được đánh giá." onRetry={refetch} />;
  return (
    <>
      <ul className={styles.reviewList} aria-busy={isFetching}>
        {page === 1 && vivu.map((r) => <li key={r.key}><ReviewCard review={r} /></li>)}
        {!currentData
          ? [0, 1, 2].map((i) => (
              <li key={i}>
                <Skeleton height={110} radius={16} />
              </li>
            ))
          : currentData.reviews.map((r) => (
              <li key={r.reviewId}>
                <ReviewCard review={fromLite(r)} />
              </li>
            ))}
      </ul>
      <Pagination page={page} totalPages={totalPages} onChange={setPage} label="Phân trang đánh giá" />
    </>
  );
}

export default function ReviewSection({ hotel }: { hotel: HotelDetail }) {
  const id = useId();
  const [showAll, setShowAll] = useState(false);
  const lite = useGetReviewsQuery({ hotelId: hotel.id, limit: PAGE_SIZE, offset: 0 });
  const mock = useGetHotelReviewsQuery(hotel.id);

  const vivu = (mock.data ?? []).map(fromVivu);
  const liteReviews = (lite.data?.reviews ?? []).map(fromLite);
  // Xem trước: đánh giá Vivu Stay lên đầu, rồi đánh giá LiteAPI có lời nhận xét (nhiều đánh giá chỉ có điểm)
  const preview = [...vivu, ...liteReviews.filter(hasText), ...liteReviews.filter((r) => !hasText(r))].slice(0, PREVIEW);
  const total = (lite.data?.total ?? hotel.reviewCount ?? 0) + vivu.length;
  const sentiment = hotel.sentiment_analysis;
  const loading = lite.isLoading || mock.isLoading;

  return (
    <section aria-labelledby={`${id}-title`} className={styles.section}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        Đánh giá của khách
      </h2>
      <div className={styles.reviews}>
        <aside className={styles.reviewSummary} aria-label="Tóm tắt đánh giá">
          {hotel.rating ? (
            <p className={styles.bigScore}>
              <b aria-label={`Điểm ${formatScore(hotel.rating)} trên 10`}>{formatScore(hotel.rating)}</b>
              <span>
                <strong>{scoreLabel(hotel.rating)}</strong>
                <small>{formatNumber(total)} đánh giá</small>
              </span>
            </p>
          ) : (
            <p className="text-body-secondary">Chưa có điểm đánh giá.</p>
          )}
          {vivu.length > 0 && <p className="small">{vivu.length} đánh giá từ khách Vivu Stay</p>}

          {!!sentiment?.categories?.length && (
            <dl className={styles.categories}>
              {sentiment.categories.map((c) => (
                <div key={c.name}>
                  <dt>{categoryLabel(c.name)}</dt>
                  <dd>
                    {formatScore(c.rating)}
                    {/* Thanh chỉ để nhìn, con số đã đọc ở trên */}
                    <span className={styles.bar} aria-hidden="true">
                      <span style={{ width: `${Math.min(100, c.rating * 10)}%` }} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {(!!sentiment?.pros?.length || !!sentiment?.cons?.length) && (
            <div className={styles.sentiment}>
              <p className="small text-body-secondary mb-1">Tóm tắt từ đánh giá (tiếng Anh)</p>
              <ul lang="en">
                {sentiment.pros?.map((p) => (
                  <li key={p} className={styles.pro}>
                    <i className="bi bi-plus-circle" aria-hidden="true" />
                    {p}
                  </li>
                ))}
                {sentiment.cons?.map((c) => (
                  <li key={c} className={styles.con}>
                    <i className="bi bi-dash-circle" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>

        <div>
          {lite.isError && !vivu.length ? (
            <ErrorState message="Chưa tải được đánh giá." onRetry={lite.refetch} />
          ) : loading ? (
            <div aria-busy="true" className={styles.reviewList}>
              {[0, 1].map((i) => (
                <Skeleton key={i} height={120} radius={16} />
              ))}
            </div>
          ) : preview.length === 0 ? (
            <p className="text-body-secondary">Khách sạn chưa có đánh giá nào.</p>
          ) : (
            <>
              <ul className={styles.reviewList}>
                {preview.map((r) => (
                  <li key={r.key}>
                    <ReviewCard review={r} />
                  </li>
                ))}
              </ul>
              {total > preview.length && (
                <button type="button" className="btn btn-outline-dark mt-3" onClick={() => setShowAll(true)}>
                  Xem tất cả {formatNumber(total)} đánh giá
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <Modal show={showAll} onHide={() => setShowAll(false)} size="lg" scrollable aria-labelledby={`${id}-all`}>
        <Modal.Header closeButton closeLabel="Đóng">
          <Modal.Title id={`${id}-all`} as="h2" className="h5 fw-bold">
            Đánh giá về {hotel.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>{showAll && <AllReviews hotelId={hotel.id} vivu={vivu} />}</Modal.Body>
      </Modal>
    </section>
  );
}
