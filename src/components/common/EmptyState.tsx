import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: string; // tên Bootstrap Icon, ví dụ "search"
  title: string;
  children?: ReactNode; // câu hướng dẫn
  action?: ReactNode; // nút gợi ý bước tiếp theo
}

// Trạng thái "không có dữ liệu" luôn kèm hướng dẫn làm gì tiếp (mục 12.5 báo cáo)
export default function EmptyState({ icon = "search", title, children, action }: EmptyStateProps) {
  return (
    <div className="text-center bg-white border rounded-4 px-3 py-5">
      <i className={`bi bi-${icon} fs-1 text-body-secondary`} aria-hidden="true" />
      <h2 className="h5 fw-bold mt-3 mb-2">{title}</h2>
      {children && <p className="text-body-secondary mx-auto mb-0" style={{ maxWidth: "32rem" }}>{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
