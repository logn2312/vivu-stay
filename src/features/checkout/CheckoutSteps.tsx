import styles from "./Checkout.module.scss";

const STEPS = ["Chọn phòng", "Nhập thông tin", "Xác nhận", "Hoàn tất"];

// Thanh tiến trình (mục 7.4 báo cáo). current: 1 = nhập thông tin, 2 = xác nhận (đếm từ 0).
// Desktop: 4 bước có tên; mobile: "Bước 2/4" + 4 vạch, tên các bước khác chỉ còn cho trình đọc màn hình
export default function CheckoutSteps({ current }: { current: number }) {
  const next = STEPS[current + 1];
  return (
    <nav className={styles.steps} aria-label="Tiến trình đặt phòng">
      <p className={styles.stepsMobile} aria-hidden="true">
        <small>
          Bước {current + 1}/{STEPS.length}
        </small>
        <strong>{STEPS[current]}</strong>
        {next && <span>Tiếp: {next}</span>}
      </p>
      <ol>
        {STEPS.map((label, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={label} className={styles[state]} aria-current={state === "current" ? "step" : undefined}>
              <span className={styles.stepDot} aria-hidden="true">
                {state === "done" ? <i className="bi bi-check-lg" /> : i + 1}
              </span>
              <span className={styles.stepLabel}>
                {label}
                {state === "done" && <span className="visually-hidden"> (đã xong)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
