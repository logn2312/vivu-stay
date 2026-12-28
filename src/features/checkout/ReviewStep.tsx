"use client";

import CancelTimeline from "@/components/booking/CancelTimeline";
import SafeImage from "@/components/common/SafeImage";
import StarRating from "@/components/common/StarRating";
import type { CheckoutSummaryData } from "@/lib/checkout";
import { formatDateWithWeekday } from "@/lib/date";
import type { CheckoutValues } from "@/schemas/checkout";
import type { HotelDetail, Prebook } from "@/types/lite";
import { SandboxNote } from "./CheckoutSummary";
import styles from "./Checkout.module.scss";

interface ReviewStepProps {
  hotel: HotelDetail;
  prebook: Prebook;
  data: CheckoutSummaryData;
  values: CheckoutValues;
  onEdit: () => void;
}

// Bước 3: xem lại mọi thứ trước khi đặt (mục 7.4 báo cáo). Chỉ hiển thị, không có ô nhập
export default function ReviewStep({ hotel, prebook, data, values, onEdit }: ReviewStepProps) {
  const { holder, guests, remarks } = values;
  const holderName = `${holder.lastName} ${holder.firstName}`;

  return (
    <>
      <section className={`${styles.card} ${styles.hotelCard}`} aria-label="Khách sạn">
        <SafeImage src={hotel.main_photo} alt="" width={160} height={120} sizes="160px" className={styles.hotelPhoto} />
        <div className={styles.hotelInfo}>
          <h2 className={styles.cardTitle}>{hotel.name}</h2>
          <StarRating stars={hotel.starRating} />
          <span className={styles.summaryMuted}>{hotel.address}</span>
          <strong>
            <i className="bi bi-calendar3 me-2" aria-hidden="true" />
            {formatDateWithWeekday(prebook.checkin)} — {formatDateWithWeekday(prebook.checkout)} · {data.nights} đêm
          </strong>
        </div>
      </section>

      <section className={styles.card} aria-labelledby="xac-nhan-phong">
        <h2 id="xac-nhan-phong" className={styles.cardTitle}>
          Phòng và chính sách huỷ
        </h2>
        <ul className={styles.roomList}>
          {data.rooms.map((r, i) => (
            <li key={i}>
              {data.rooms.length > 1 && <span className={styles.summaryMuted}>Phòng {i + 1}: </span>}
              {r.name} · {r.guests}
            </li>
          ))}
        </ul>
        <p className={styles.cardLead}>
          <i className="bi bi-cup-hot me-1" aria-hidden="true" />
          {data.board}
        </p>
        <CancelTimeline refundable={data.cancel.refundable} steps={data.cancelSteps} />
      </section>

      <section className={styles.card} aria-labelledby="xac-nhan-nguoi-dat">
        <div className={styles.cardHeadRow}>
          <h2 id="xac-nhan-nguoi-dat" className={styles.cardTitle}>
            Thông tin người đặt
          </h2>
          <button type="button" className="btn btn-link p-0 fw-semibold" onClick={onEdit}>
            Sửa<span className="visually-hidden"> thông tin người đặt</span>
          </button>
        </div>
        <dl className={styles.facts}>
          <div>
            <dt>Người đặt</dt>
            <dd>{holderName}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{holder.email}</dd>
          </div>
          <div>
            <dt>Số điện thoại</dt>
            <dd>{holder.phone}</dd>
          </div>
          {guests.map((g, i) => (
            <div key={i}>
              <dt>Khách phòng {i + 1}</dt>
              <dd>{g.sameAsHolder ? holderName : `${g.lastName} ${g.firstName}`}</dd>
            </div>
          ))}
          {remarks && (
            <div className={styles.factWide}>
              <dt>Yêu cầu đặc biệt</dt>
              <dd>{remarks}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className={styles.card} aria-labelledby="xac-nhan-thanh-toan">
        <h2 id="xac-nhan-thanh-toan" className={styles.cardTitle}>
          Thanh toán
        </h2>
        <p className="fw-semibold">
          <i className="bi bi-credit-card me-2" aria-hidden="true" />
          Thẻ tín dụng (giả lập)
        </p>
        <SandboxNote />
      </section>
    </>
  );
}
