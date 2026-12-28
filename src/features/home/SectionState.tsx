// Trạng thái lỗi dùng chung cho các mục ở trang chủ: báo lỗi + nút thử lại (mục 12.5 báo cáo)
export function SectionError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="alert alert-light border d-flex flex-wrap align-items-center gap-3 mb-0" role="alert">
      <i className="bi bi-wifi-off fs-4 text-body-secondary" aria-hidden="true" />
      <span className="flex-grow-1">{message}</span>
      <button type="button" className="btn btn-outline-dark btn-sm" onClick={onRetry}>
        Thử lại
      </button>
    </div>
  );
}
