import styles from "./SearchBar.module.scss";

interface StepperProps {
  label: string; // "Người lớn"
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  context?: string; // "phòng 2": để trình đọc màn hình phân biệt các nút giống nhau
}

// Nút − số + để chọn số lượng
export default function Stepper({ label, hint, value, min, max, onChange, context = "" }: StepperProps) {
  const name = `${label.toLowerCase()}${context ? ` ${context}` : ""}`;
  return (
    <div className={styles.stepper}>
      <div>
        <div className="fw-semibold">{label}</div>
        {hint && <div className="small text-body-secondary">{hint}</div>}
      </div>
      <div className={styles.stepperControls}>
        <button type="button" className={styles.stepButton} aria-label={`Giảm số ${name}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <i className="bi bi-dash" aria-hidden="true" />
        </button>
        <output className={styles.stepValue} aria-live="polite" aria-label={`Số ${name}`}>
          {value}
        </output>
        <button type="button" className={styles.stepButton} aria-label={`Tăng số ${name}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <i className="bi bi-plus" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
