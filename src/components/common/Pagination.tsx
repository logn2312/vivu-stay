import styles from "./Pagination.module.scss";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  label?: string;
}

// Các số trang cần hiện: trang đầu, trang cuối, 1 trang hai bên trang hiện tại; chỗ trống là "…"
export function pageItems(page: number, totalPages: number): (number | "gap")[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages));
  const sorted = [...pages].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["gap" as const, p] : [p]));
}

// Dùng ở kết quả tìm kiếm, sau này dùng lại ở các bảng Admin
export default function Pagination({ page, totalPages, onChange, label = "Phân trang" }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={label} className={styles.pagination}>
      <button type="button" className={styles.item} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Trang trước">
        <i className="bi bi-chevron-left" aria-hidden="true" />
      </button>
      {pageItems(page, totalPages).map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} className={styles.gap} aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={item === page ? styles.current : styles.item}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Trang ${item}`}
            onClick={() => item !== page && onChange(item)}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" className={styles.item} disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Trang sau">
        <i className="bi bi-chevron-right" aria-hidden="true" />
      </button>
    </nav>
  );
}
