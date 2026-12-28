import styles from "./Skeleton.module.scss";

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}

// Khối xám nhấp nháy giữ chỗ trong lúc tải, cùng kích thước nội dung thật để trang không nhảy.
// aria-hidden: trình đọc màn hình bỏ qua; vùng chứa nên có aria-busy="true".
export default function Skeleton({ width = "100%", height = "1em", radius = 8, className = "" }: SkeletonProps) {
  return <span className={`${styles.skeleton} ${className}`} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}
