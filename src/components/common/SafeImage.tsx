"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import styles from "./SafeImage.module.scss";

// Đúng với images.remotePatterns trong next.config.ts: chỉ những ảnh này Next mới tự nén, đổi cỡ.
// Ảnh nằm ngoài danh sách mà vẫn qua bộ tối ưu thì Next báo lỗi, nên phải so cả đường dẫn, không chỉ domain.
const OPTIMIZED_PREFIXES = ["https://static.cupid.travel/hotels/", "https://static.cupid.travel/rooms-large-pictures/"];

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

  // src không phải URL tuyệt đối ("/logo.png"): ảnh nội bộ, để Next xử lý
  const optimized = !/^https?:\/\//.test(src) || OPTIMIZED_PREFIXES.some((prefix) => src.startsWith(prefix));

  return (
    <Image src={src} alt={alt} className={className} unoptimized={!optimized} onError={() => setFailedSrc(src)} {...props} />
  );
}
