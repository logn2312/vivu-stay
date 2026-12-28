"use client";

import { useId, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { to24h } from "@/lib/date";
import { allFacilities, highlightFacilities } from "@/lib/facilities";
import { htmlToBlocks } from "@/lib/html";
import type { HotelDetail } from "@/types/lite";
import styles from "./HotelDetail.module.scss";

const PREVIEW_BLOCKS = 2;

// Tổng quan: mô tả (rút gọn, bấm "Xem thêm"), giờ nhận/trả phòng, tiện nghi nổi bật
export default function HotelOverview({ hotel }: { hotel: HotelDetail }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [showFacilities, setShowFacilities] = useState(false);

  const blocks = useMemo(() => htmlToBlocks(hotel.hotelDescription), [hotel.hotelDescription]);
  const visible = expanded ? blocks : blocks.slice(0, PREVIEW_BLOCKS);
  const highlights = useMemo(() => highlightFacilities(hotel.facilities ?? []), [hotel.facilities]);
  const facilities = useMemo(() => allFacilities(hotel.facilities ?? []), [hotel.facilities]);
  const times = hotel.checkinCheckoutTimes;

  return (
    <>
      <section aria-labelledby={`${id}-overview`} className={styles.section}>
        <h2 id={`${id}-overview`} className={styles.sectionTitle}>
          Tổng quan
        </h2>
        {blocks.length === 0 ? (
          <p className="text-body-secondary">Khách sạn chưa có mô tả.</p>
        ) : (
          // Mô tả LiteAPI viết bằng tiếng Anh
          <div id={`${id}-description`} lang="en" className={styles.description}>
            {visible.map((b, i) => (
              <p key={i}>
                {b.heading && <strong>{b.heading}. </strong>}
                {b.text}
              </p>
            ))}
          </div>
        )}
        {blocks.length > PREVIEW_BLOCKS && (
          <button
            type="button"
            className="btn btn-link p-0 fw-semibold"
            aria-expanded={expanded}
            aria-controls={`${id}-description`}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Thu gọn" : "Xem thêm"}
          </button>
        )}

        {times && (times.checkin_start || times.checkout) && (
          <dl className={styles.times}>
            {times.checkin_start && (
              <div>
                <dt>
                  <i className="bi bi-clock" aria-hidden="true" />
                  Nhận phòng
                </dt>
                <dd>
                  Từ {to24h(times.checkin_start)}
                  {times.checkin_end ? ` đến ${to24h(times.checkin_end)}` : ""}
                </dd>
              </div>
            )}
            {times.checkout && (
              <div>
                <dt>
                  <i className="bi bi-clock-history" aria-hidden="true" />
                  Trả phòng
                </dt>
                <dd>Trước {to24h(times.checkout)}</dd>
              </div>
            )}
          </dl>
        )}
      </section>

      <section aria-labelledby={`${id}-facilities`} className={styles.section}>
        <h2 id={`${id}-facilities`} className={styles.sectionTitle}>
          Tiện nghi
        </h2>
        {facilities.length === 0 ? (
          <p className="text-body-secondary">Khách sạn chưa cập nhật tiện nghi.</p>
        ) : (
          <>
            <ul className={styles.facilities}>
              {(highlights.length ? highlights : facilities.slice(0, 8)).map((f) => (
                <li key={f.id} lang={f.translated ? undefined : "en"}>
                  <i className={`bi ${f.icon}`} aria-hidden="true" />
                  {f.label}
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-link p-0 fw-semibold" onClick={() => setShowFacilities(true)}>
              Xem tất cả {facilities.length} tiện nghi
            </button>
          </>
        )}
      </section>

      <Modal show={showFacilities} onHide={() => setShowFacilities(false)} scrollable centered aria-labelledby={`${id}-all`}>
        <Modal.Header closeButton closeLabel="Đóng">
          <Modal.Title id={`${id}-all`} as="h2" className="h5 fw-bold">
            Tiện nghi của {hotel.name}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ul className={`${styles.facilities} ${styles.facilitiesAll}`}>
            {facilities.map((f) => (
              <li key={f.id} lang={f.translated ? undefined : "en"}>
                <i className={`bi ${f.icon}`} aria-hidden="true" />
                {f.label}
              </li>
            ))}
          </ul>
        </Modal.Body>
      </Modal>
    </>
  );
}
