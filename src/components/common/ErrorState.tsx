interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

// Báo lỗi + nút thử lại, dùng cho mọi chỗ tải dữ liệu (mục 12.5 báo cáo)
export default function ErrorState({ message, onRetry }: ErrorStateProps) {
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
