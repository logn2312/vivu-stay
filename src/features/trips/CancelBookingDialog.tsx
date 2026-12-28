"use client";

import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { formatDateWithWeekday } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import { cancelEstimate } from "@/lib/trips";
import { useGetMyReviewsQuery, useMarkBookingCancelledMutation } from "@/services/appApi";
import { useCancelBookingMutation } from "@/services/liteApi";
import type { AppError } from "@/types/app";
import type { Booking } from "@/types/lite";
import styles from "./BookingDetail.module.scss";

interface CancelBookingDialogProps {
  booking: Booking;
  openedAt: Date | null; // lúc bấm "Huỷ đặt phòng" (ghi trong hàm xử lý sự kiện, không gọi new Date() lúc render); null = đóng
  onClose: () => void;
}

// "Huỷ đặt phòng?" kèm phí huỷ dự kiến (wireframe 06, mục 7.6 báo cáo)
export default function CancelBookingDialog({ booking, openedAt, onClose }: CancelBookingDialogProps) {
  const [cancelBooking] = useCancelBookingMutation();
  const [markCancelled] = useMarkBookingCancelledMutation();
  // Đã viết đánh giá cho đơn này thì báo trước: huỷ đơn sẽ gỡ đánh giá đó
  const { hasReview } = useGetMyReviewsQuery(undefined, {
    selectFromResult: ({ data }) => ({ hasReview: data?.some((r) => r.bookingId === booking.bookingId) ?? false }),
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = useRef(false); // bấm "Xác nhận huỷ" hai lần liền chỉ gửi một request

  // Tính theo lúc mở hộp thoại: mở lại sau khi qua mốc phí thì số tiền đổi theo
  const estimate = useMemo(() => (openedAt ? cancelEstimate(booking, openedAt) : null), [booking, openedAt]);

  async function confirm() {
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    setError(null);
    try {
      const result = await cancelBooking(booking.bookingId).unwrap();
      // Ghi lại ở Mock API (không cho đánh giá đơn đã huỷ). Lỗi ở bước này không làm hỏng việc huỷ đã xong
      await markCancelled(booking.bookingId)
        .unwrap()
        .catch(() => undefined);
      toast.success(
        result.cancellation_fee > 0
          ? `Đã huỷ đơn. Phí huỷ ${formatPrice(result.cancellation_fee)}, hoàn lại ${formatPrice(result.refund_amount)}.`
          : `Đã huỷ đơn. Bạn được hoàn ${formatPrice(result.refund_amount)}.`,
        { duration: 8000 },
      );
      onClose();
    } catch (e) {
      setError((e as AppError).message);
    } finally {
      locked.current = false;
      setPending(false);
    }
  }

  return (
    <ConfirmDialog
      show={openedAt !== null}
      title="Huỷ đặt phòng?"
      confirmLabel="Xác nhận huỷ"
      cancelLabel="Giữ đặt phòng"
      pendingLabel="Đang huỷ…"
      danger
      pending={pending}
      onConfirm={confirm}
      onCancel={() => {
        setError(null);
        onClose();
      }}
    >
      <p className={styles.muted}>
        {booking.hotel.name} · {formatDateWithWeekday(booking.checkin)} — {formatDateWithWeekday(booking.checkout)} · Mã {booking.bookingId}
      </p>
      {estimate && (
        <div className={styles.estimate}>
          <dl>
            <div>
              <dt>Phí huỷ dự kiến</dt>
              <dd className={estimate.fee > 0 ? "text-danger" : "text-success"}>{formatPrice(estimate.fee)}</dd>
            </div>
            <div className={styles.estimateRefund}>
              <dt>Số tiền hoàn lại</dt>
              <dd>{formatPrice(estimate.refund)}</dd>
            </div>
          </dl>
          <p>
            {estimate.freeUntil
              ? `Bạn đang trong thời gian huỷ miễn phí (đến ${estimate.freeUntil.time} ngày ${estimate.freeUntil.date}, giờ Việt Nam).`
              : estimate.refundable
                ? "Đã qua hạn huỷ miễn phí: phí huỷ tính theo chính sách của đơn."
                : "Giá không hoàn tiền: huỷ đơn sẽ không được hoàn tiền."}
          </p>
        </div>
      )}
      <p className="text-danger mb-0">
        <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
        Thao tác này không thể hoàn tác.{hasReview && " Đánh giá bạn đã viết cho đơn này cũng sẽ bị gỡ."}
      </p>
      {error && (
        <div className="alert alert-danger mt-3 mb-0" role="alert">
          Chưa huỷ được đơn: {error}. Vui lòng thử lại.
        </div>
      )}
    </ConfirmDialog>
  );
}
