"use client";

import { useState } from "react";
import SafeImage from "@/components/common/SafeImage";
import type { HotelImage } from "@/types/lite";
import PhotoViewer from "./PhotoViewer";
import styles from "./HotelDetail.module.scss";

interface HotelGalleryProps {
  name: string;
  images: HotelImage[];
}

// Desktop: 1 ảnh lớn + 4 ảnh nhỏ. Mobile: 1 ảnh kèm số ảnh. Bấm ảnh nào thì mở trình xem ở đúng ảnh đó
export default function HotelGallery({ name, images }: HotelGalleryProps) {
  const [index, setIndex] = useState<number | null>(null);
  // Ảnh đặt làm ảnh chính lên đầu; urlHd nét hơn cho trình xem toàn màn hình
  const sorted = [...images].sort((a, b) => Number(b.defaultImage) - Number(a.defaultImage));
  const photos = sorted.map((img) => ({ url: img.urlHd || img.url, caption: img.caption }));
  const preview = sorted.slice(0, 5);

  if (preview.length === 0) {
    return (
      <div className={styles.gallery}>
        <div className={styles.galleryMain}>
          <SafeImage src={null} alt={`Chưa có ảnh của ${name}`} fill />
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={`${styles.gallery} ${preview.length < 5 ? styles.gallerySingle : ""}`}>
        {preview.map((img, i) => (
          <button
            key={img.url}
            type="button"
            className={i === 0 ? styles.galleryMain : styles.galleryThumb}
            onClick={() => setIndex(i)}
            aria-label={`Xem ảnh ${i + 1} trên ${sorted.length} của ${name}`}
          >
            <SafeImage
              src={img.url}
              alt=""
              fill
              // 5 ảnh đều nằm ngay màn hình đầu: tải ngay, không lazy. Ảnh lớn là phần tử lớn nhất (LCP)
              // nên xin trình duyệt ưu tiên tải trước. Không dùng preload: tài liệu Next 16 dặn không dùng
              // cùng loading, và trang này chỉ render trên trình duyệt nên <link rel="preload"> không giúp gì
              loading="eager"
              fetchPriority={i === 0 ? "high" : undefined}
              sizes={i === 0 ? "(min-width: 992px) 60vw, 100vw" : "(min-width: 992px) 20vw, 50vw"}
              className={styles.cover}
            />
          </button>
        ))}
        <button type="button" className={`btn btn-light btn-sm ${styles.galleryAll}`} onClick={() => setIndex(0)}>
          <i className="bi bi-grid-3x3-gap me-2" aria-hidden="true" />
          <span className="d-none d-md-inline">Xem tất cả {sorted.length} ảnh</span>
          <span className="d-md-none">1/{sorted.length}</span>
        </button>
      </div>
      <PhotoViewer title={name} photos={photos} index={index} onIndexChange={setIndex} />
    </>
  );
}
