import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: string; // tên Bootstrap Icon, ví dụ "search"
  title: string;
  children?: ReactNode; // câu hướng dẫn
  action?: ReactNode; // nút gợi ý bước tiếp theo
  headingLevel?: 2 | 3; // nằm trong một mục đã có h2 thì dùng h3 cho đúng thứ bậc tiêu đề
}

// Trạng thái "không có dữ liệu" luôn kèm hướng dẫn làm gì tiếp (mục 12.5 báo cáo)
export default function EmptyState({ icon = "search", title, children, action, headingLevel = 2 }: EmptyStateProps) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return (
    <div className="text-center bg-white border rounded-4 px-3 py-5">
      <i className={`bi bi-${icon} fs-1 text-body-secondary`} aria-hidden="true" />
      <Heading className="h5 fw-bold mt-3 mb-2">{title}</Heading>
      {children && <p className="text-body-secondary mx-auto mb-0" style={{ maxWidth: "32rem" }}>{children}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
