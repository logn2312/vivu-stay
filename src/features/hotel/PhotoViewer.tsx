"use client";

import { useEffect, useId } from "react";
import Modal from "react-bootstrap/Modal";
import SafeImage from "@/components/common/SafeImage";
import styles from "./HotelDetail.module.scss";

export interface Photo {
  url: string;
  caption?: string;
}

interface PhotoViewerProps {
  title: string;
  photos: Photo[];
  index: number | null; // null: đang đóng
  onIndexChange: (index: number | null) => void;
}

// Xem ảnh toàn màn hình: nút trước/sau, phím ← →, Esc để đóng (Modal của Bootstrap tự giữ focus bên trong)
export default function PhotoViewer({ title, photos, index, onIndexChange }: PhotoViewerProps) {
  const id = useId();
  const open = index !== null && photos.length > 0;
  const current = open ? photos[index] : null;
  const go = (step: number) => index !== null && onIndexChange((index + step + photos.length) % photos.length);

  // Modal của react-bootstrap không nhận onKeyDown, nên nghe phím trên window khi đang mở.
  // Không chạy khi focus ở ô nhập (không có ở đây, nhưng giữ cho chắc)
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") onIndexChange((index! + 1) % photos.length);
      if (e.key === "ArrowLeft") onIndexChange((index! - 1 + photos.length) % photos.length);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, photos.length, onIndexChange]);

  return (
    <Modal
      show={open}
      onHide={() => onIndexChange(null)}
      fullscreen
      contentClassName={styles.viewer}
      aria-labelledby={`${id}-title`}
    >
      <Modal.Header closeButton closeVariant="white" closeLabel="Đóng" className={styles.viewerHeader}>
        <Modal.Title id={`${id}-title`} as="h2" className="h6 mb-0">
          {title}
        </Modal.Title>
        {/* aria-live: trình đọc màn hình đọc "Ảnh 3 trên 42" mỗi lần chuyển ảnh */}
        <span className="ms-auto me-3 small" aria-live="polite">
          Ảnh {(index ?? 0) + 1} trên {photos.length}
        </span>
      </Modal.Header>
      <Modal.Body className={styles.viewerBody}>
        {current && (
          <div className={styles.viewerStage}>
            <SafeImage key={current.url} src={current.url} alt={current.caption || `${title}, ảnh ${(index ?? 0) + 1}`} fill sizes="100vw" loading="eager" className={styles.viewerImg} />
          </div>
        )}
        {photos.length > 1 && (
          <>
            <button type="button" className={`${styles.viewerNav} ${styles.prev}`} onClick={() => go(-1)} aria-label="Ảnh trước">
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>
            <button type="button" className={`${styles.viewerNav} ${styles.next}`} onClick={() => go(1)} aria-label="Ảnh sau">
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>
          </>
        )}
        {current?.caption && <p className={styles.viewerCaption}>{current.caption}</p>}
      </Modal.Body>
    </Modal>
  );
}
