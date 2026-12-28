import { formatNumber, formatScore, scoreLabel } from "@/lib/format";
import styles from "./ScoreBadge.module.scss";

interface ScoreBadgeProps {
  score: number; // thang 10
  reviewCount?: number;
}

// "9,8  Xuất sắc · 1.895 đánh giá"
export default function ScoreBadge({ score, reviewCount }: ScoreBadgeProps) {
  if (!score) return <span className="small text-body-secondary">Chưa có đánh giá</span>;
  return (
    <span className={styles.wrap}>
      <b className={styles.badge} aria-label={`Điểm ${formatScore(score)} trên 10`}>
        {formatScore(score)}
      </b>
      <span>
        {scoreLabel(score)}
        {reviewCount ? <span className="text-body-secondary"> · {formatNumber(reviewCount)} đánh giá</span> : null}
      </span>
    </span>
  );
}
