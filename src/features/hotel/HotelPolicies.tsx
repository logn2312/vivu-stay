"use client";

import { useId, useState } from "react";
import { to24h } from "@/lib/date";
import type { HotelDetail } from "@/types/lite";
import styles from "./HotelDetail.module.scss";

interface PolicyRow {
  label: string;
  text: string;
  lang?: string;
}

const PARKING: Record<string, string> = {
  FREE: "Có chỗ đỗ xe miễn phí.",
  PAID: "Có chỗ đỗ xe, tính phí.",
  NOT_AVAILABLE: "Khách sạn không có chỗ đỗ xe.",
};

// Ghép chính sách từ các trường có cấu trúc (đã dịch) và chữ tự do của khách sạn (tiếng Anh).
// Trường nào null (khách sạn không khai báo) thì không hiện, không đoán.
function policyRows(hotel: HotelDetail): PolicyRow[] {
  const rows: PolicyRow[] = [];
  const times = hotel.checkinCheckoutTimes;
  if (times?.checkin_start || times?.checkout) {
    const parts = [times.checkin_start && `Nhận phòng từ ${to24h(times.checkin_start)}`, times.checkout && `trả phòng trước ${to24h(times.checkout)}`];
    rows.push({ label: "Giờ nhận, trả phòng", text: parts.filter(Boolean).join(", ") + "." });
  }

  const children = hotel.childAllowed ?? hotel.policyAttributes?.children?.allowed;
  if (children !== null && children !== undefined) {
    const crib = hotel.policyAttributes?.children?.cribAvailable ? " Có nôi cho em bé." : "";
    rows.push({ label: "Trẻ em", text: children ? `Khách sạn nhận khách đi cùng trẻ em.${crib}` : "Khách sạn không nhận trẻ em." });
  }

  const pets = hotel.petsAllowed ?? hotel.policyAttributes?.pets?.allowed;
  if (pets !== null && pets !== undefined) {
    rows.push({ label: "Thú cưng", text: pets ? "Cho phép mang theo thú cưng." : "Không cho phép mang theo thú cưng." });
  }

  if (hotel.parking && PARKING[hotel.parking]) rows.push({ label: "Đỗ xe", text: PARKING[hotel.parking] });

  const payment = hotel.policyAttributes?.payment;
  if (payment?.cardsAccepted) rows.push({ label: "Thanh toán tại khách sạn", text: "Chấp nhận thẻ tín dụng, thẻ ghi nợ." });

  for (const p of hotel.policies ?? []) {
    if (p.description) rows.push({ label: p.name, text: p.description, lang: "en" });
  }
  return rows;
}

const INFO_PREVIEW = 220;

export default function HotelPolicies({ hotel }: { hotel: HotelDetail }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const rows = policyRows(hotel);
  const info = hotel.hotelImportantInformation?.trim() ?? "";
  if (rows.length === 0 && !info) return null;

  return (
    <section aria-labelledby={`${id}-title`} className={styles.section}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        Chính sách khách sạn
      </h2>
      <dl className={styles.policies}>
        {rows.map((row, i) => (
          <div key={i}>
            <dt lang={row.lang}>{row.label}</dt>
            <dd lang={row.lang}>{row.text}</dd>
          </div>
        ))}
        {info && (
          <div>
            <dt>Thông tin quan trọng</dt>
            <dd>
              <span id={`${id}-info`} lang="en" className={styles.preLine}>
                {expanded || info.length <= INFO_PREVIEW ? info : `${info.slice(0, INFO_PREVIEW).trimEnd()}…`}
              </span>
              {info.length > INFO_PREVIEW && (
                <button
                  type="button"
                  className="btn btn-link p-0 ms-1 fw-semibold align-baseline"
                  aria-expanded={expanded}
                  aria-controls={`${id}-info`}
                  onClick={() => setExpanded((v) => !v)}
                >
                  {expanded ? "Thu gọn" : "Xem thêm"}
                </button>
              )}
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}
