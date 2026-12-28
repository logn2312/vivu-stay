"use client";

import { useId, useState } from "react";
import SafeImage from "@/components/common/SafeImage";
import StarRating from "@/components/common/StarRating";
import { cityLabel } from "@/lib/cityNames";
import type { CheckoutSummaryData } from "@/lib/checkout";
import { formatDateWithWeekday } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import type { HotelDetail, Prebook } from "@/types/lite";
import styles from "./Checkout.module.scss";

interface CheckoutSummaryProps {
  hotel: HotelDetail;
  prebook: Prebook;
  data: CheckoutSummaryData;
  priceNote?: string; // "Giá đã cập nhật so với lúc chọn phòng"
}

// Thẻ tóm tắt đơn: cột phải trên desktop (dính khi cuộn); mobile thu gọn thành một dòng, bấm "Chi tiết" để mở
export default function CheckoutSummary({ hotel, prebook, data, priceNote }: CheckoutSummaryProps) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const { price } = data;

  return (
    <aside className={styles.summary} aria-labelledby={`${bodyId}-tieu-de`}>
      <div className={styles.summaryHead}>
        <SafeImage src={hotel.main_photo} alt="" width={96} height={72} sizes="96px" className={styles.summaryPhoto} />
        <div className={styles.summaryHotel}>
          <h2 id={`${bodyId}-tieu-de`} className={styles.summaryName}>
            {hotel.name}
          </h2>
          <StarRating stars={hotel.starRating} />
          <span className={styles.summaryMuted}>{cityLabel(hotel.city)}</span>
        </div>
        {/* Chỉ hiện trên mobile: tổng tiền + nút mở chi tiết */}
        <div className={styles.summaryToggle}>
          <strong>{formatPrice(price.total)}</strong>
          <button type="button" className="btn btn-link btn-sm p-0" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((v) => !v)}>
            {open ? "Thu gọn" : "Chi tiết"}
            <i className={`bi ${open ? "bi-chevron-up" : "bi-chevron-down"} ms-1`} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id={bodyId} className={`${styles.summaryBody} ${open ? styles.summaryOpen : ""}`}>
        <dl className={styles.summaryDates}>
          <div>
            <dt>Nhận phòng</dt>
            <dd>
              <strong>{formatDateWithWeekday(prebook.checkin)}</strong>
              {data.checkinTime && <small>Từ {data.checkinTime}</small>}
            </dd>
          </div>
          <div>
            <dt>Trả phòng</dt>
            <dd>
              <strong>{formatDateWithWeekday(prebook.checkout)}</strong>
              {data.checkoutTime && <small>Trước {data.checkoutTime}</small>}
            </dd>
          </div>
        </dl>
        <p className={styles.summaryMuted}>
          {data.nights} đêm · {data.guests}
        </p>

        <div className={styles.summaryRoom}>
          {groupNames(data.rooms.map((r) => r.name)).map((name) => (
            <strong key={name}>{name}</strong>
          ))}
          <span>
            <i className="bi bi-cup-hot me-1" aria-hidden="true" />
            {data.board}
          </span>
          {data.cancel.refundable ? (
            <span className={`${styles.tag} ${styles.tagFree}`}>
              <i className="bi bi-check2 me-1" aria-hidden="true" />
              {data.cancel.freeUntil
                ? `Huỷ miễn phí trước ${data.cancel.freeUntil.time} ngày ${data.cancel.freeUntil.date}`
                : "Huỷ miễn phí"}
            </span>
          ) : (
            <span className={styles.tag}>Không hoàn tiền</span>
          )}
        </div>

        <dl className={styles.summaryPrice}>
          <div>
            <dt>Giá phòng ({data.nights} đêm)</dt>
            <dd>{formatPrice(price.room)}</dd>
          </div>
          {price.taxes > 0 && (
            <div>
              <dt>Thuế và phí</dt>
              <dd>{formatPrice(price.taxes)}</dd>
            </div>
          )}
          <div className={styles.summaryTotal}>
            <dt>Tổng cộng</dt>
            <dd>{formatPrice(price.total)}</dd>
          </div>
        </dl>
        {price.payAtHotel > 0 && (
          <p className={styles.summaryMuted}>Chưa gồm {formatPrice(price.payAtHotel)} thuế, phí trả tại khách sạn.</p>
        )}
        {priceNote && (
          <p className={`${styles.summaryMuted} ${styles.priceNote}`}>
            <i className="bi bi-info-circle me-1" aria-hidden="true" />
            {priceNote}
          </p>
        )}
        <SandboxNote />
      </div>
    </aside>
  );
}

// "Grand Premium Room" ×2 → "2 × Grand Premium Room"
function groupNames(names: string[]) {
  const counts = new Map<string, number>();
  for (const n of names) counts.set(n, (counts.get(n) ?? 0) + 1);
  return [...counts.entries()].map(([name, count]) => (count > 1 ? `${count} × ${name}` : name));
}

export function SandboxNote() {
  return (
    <p className={styles.sandbox}>
      <i className="bi bi-info-circle" aria-hidden="true" />
      <span>
        <strong>Môi trường thử nghiệm</strong>
        Không phát sinh thanh toán thật
      </span>
    </p>
  );
}
