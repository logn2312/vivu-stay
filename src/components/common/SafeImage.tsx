"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import styles from "./SafeImage.module.scss";

// Domain đã khai báo trong next.config.ts (images.remotePatterns): Next tự nén, đổi cỡ ảnh
const OPTIMIZED_HOST = "static.cupid.travel";

type SafeImageProps = Omit<ImageProps, "src"> & { src?: string | null };

// Ảnh từ LiteAPI có thể rỗng, hỏng link, hoặc nằm trên domain lạ.
// Lỗi hoặc rỗng thì hiện khối giữ chỗ; domain lạ thì hiện ảnh gốc, không qua bộ tối ưu của Next.
export default function SafeImage({ src, alt, className, ...props }: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span className={`${styles.fallback} ${className ?? ""}`} role="img" aria-label={alt || "Chưa có ảnh"}>
        <i className="bi bi-image" aria-hidden="true" />
      </span>
    );
  }

  let optimized = false;
  try {
    optimized = new URL(src).hostname === OPTIMIZED_HOST;
  } catch {
    // src không phải URL tuyệt đối: để Next xử lý như ảnh nội bộ
    optimized = true;
  }

  return (
    <Image src={src} alt={alt} className={className} unoptimized={!optimized} onError={() => setFailedSrc(src)} {...props} />
  );
}
