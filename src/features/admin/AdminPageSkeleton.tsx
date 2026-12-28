import Skeleton from "@/components/common/Skeleton";

// Khung giữ chỗ của một trang quản lý: tiêu đề, thanh lọc, bảng
export default function AdminPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải">
      <Skeleton width={220} height={36} />
      <Skeleton width={120} height={18} className="mt-2" />
      <Skeleton height={48} className="mt-4" />
      <Skeleton height={420} radius={16} className="mt-3" />
    </div>
  );
}
