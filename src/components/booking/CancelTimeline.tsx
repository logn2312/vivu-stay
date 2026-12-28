import type { CancelStep } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import styles from "./CancelTimeline.module.scss";

interface CancelTimelineProps {
  refundable: boolean;
  steps: CancelStep[];
}

// Chính sách huỷ dạng mốc thời gian (trang đặt phòng và trang chi tiết đơn). Giờ đã đổi sang giờ Việt Nam
export default function CancelTimeline({ refundable, steps }: CancelTimelineProps) {
  if (!refundable) {
    return (
      <ol className={styles.timeline}>
        <li className={styles.fee}>
          <strong>Không hoàn tiền</strong>
          <span>Huỷ hoặc không đến nhận phòng vẫn mất toàn bộ tiền phòng.</span>
        </li>
      </ol>
    );
  }
  if (!steps.length) {
    return (
      <ol className={styles.timeline}>
        <li className={styles.free}>
          <strong>Huỷ miễn phí</strong>
          <span>Khách sạn không ghi phí huỷ cho lựa chọn này.</span>
        </li>
      </ol>
    );
  }
  return (
    <>
      <ol className={styles.timeline}>
        {steps.map((s) =>
          s.kind === "free" ? (
            <li key="free" className={styles.free}>
              <strong>
                Trước {s.time} ngày {s.date}
              </strong>
              <span>Huỷ miễn phí, hoàn toàn bộ tiền phòng</span>
            </li>
          ) : (
            <li key={`${s.date}-${s.time}`} className={styles.fee}>
              <strong>
                Từ {s.time} ngày {s.date}
              </strong>
              <span>Phí huỷ {formatPrice(s.amount)}</span>
            </li>
          ),
        )}
      </ol>
      <p className={styles.note}>Giờ Việt Nam (GMT+7)</p>
    </>
  );
}
