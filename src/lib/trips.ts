import type { Booking } from "@/types/lite";
import type { BookingLink } from "@/types/app";
import { gmtToVietnam, nightsBetween } from "./date";

// Hàm thuần cho trang Chuyến đi và chi tiết đơn: không gọi API, không dính React.
// "today" truyền vào (YYYY-MM-DD) để kết quả không phụ thuộc lúc chạy và test được

export type TripTab = "upcoming" | "completed" | "cancelled";
export const TRIP_TABS: { id: TripTab; label: string }[] = [
  { id: "upcoming", label: "Sắp tới" },
  { id: "completed", label: "Đã hoàn thành" },
  { id: "cancelled", label: "Đã huỷ" },
];

export function isCancelled(booking: Pick<Booking, "status">) {
  return booking.status !== "CONFIRMED";
}

// Đơn đã trả phòng (ngày trả phòng ≤ hôm nay) là "Đã hoàn thành"; đang ở hoặc chưa đến là "Sắp tới"
export function tripTab(booking: Pick<Booking, "status" | "checkout">, today: string): TripTab {
  if (isCancelled(booking)) return "cancelled";
  return booking.checkout <= today ? "completed" : "upcoming";
}

// Sắp tới: gần nhất lên đầu. Đã hoàn thành: mới trả phòng lên đầu. Đã huỷ: mới huỷ lên đầu
export function sortTrips(bookings: Booking[], tab: TripTab) {
  const list = [...bookings];
  if (tab === "upcoming") return list.sort((a, b) => a.checkin.localeCompare(b.checkin));
  if (tab === "completed") return list.sort((a, b) => b.checkout.localeCompare(a.checkout));
  return list.sort((a, b) => (b.cancelledAt ?? b.createdAt).localeCompare(a.cancelledAt ?? a.createdAt));
}

// Nhãn thời gian của đơn sắp tới: "Còn 28 ngày", "Ngày mai", "Đang lưu trú"
export function countdownLabel(checkin: string, checkout: string, today: string) {
  if (checkin <= today && today < checkout) return "Đang lưu trú";
  const days = nightsBetween(today, checkin);
  if (days === 0) return "Hôm nay";
  if (days === 1) return "Ngày mai";
  return `Còn ${days} ngày`;
}

// Huỷ, sửa thông tin: chỉ đơn còn hiệu lực và chưa đến ngày nhận phòng
export function canChangeBooking(booking: Pick<Booking, "status" | "checkin">, today: string) {
  return !isCancelled(booking) && today <= booking.checkin;
}

// Đánh giá: đơn đặt thành công, chưa huỷ (mục 7.11 báo cáo: "đã có đơn đặt phòng thành công", mỗi đơn một lần)
export function canReview(booking: Pick<Booking, "status">, link: Pick<BookingLink, "cancelledAt"> | undefined) {
  return !isCancelled(booking) && !link?.cancelledAt;
}

export interface CancelEstimate {
  fee: number;
  refund: number;
  freeUntil: { time: string; date: string } | null; // còn trong hạn huỷ miễn phí thì đến lúc nào
  refundable: boolean;
}

// Phí huỷ dự kiến nếu huỷ lúc "now": cộng các mốc phí đã tới (mốc giờ GMT), không vượt giá đơn.
// Giá không hoàn tiền (NRFN, cancelPolicyInfos null) thì mất toàn bộ. Đã thử: LiteAPI tính ra đúng như vậy
export function cancelEstimate(booking: Booking, now: Date): CancelEstimate {
  const refundable = booking.cancellationPolicies?.refundableTag === "RFN";
  if (!refundable) return { fee: booking.price, refund: 0, freeUntil: null, refundable };

  const steps = (booking.cancellationPolicies.cancelPolicyInfos ?? [])
    .filter((info) => info.amount > 0)
    .map((info) => ({ amount: info.amount, vn: gmtToVietnam(info.cancelTime) }))
    .filter((step) => step.vn !== null)
    .sort((a, b) => a.vn!.iso.localeCompare(b.vn!.iso));

  const nowIso = now.toISOString();
  const charged = steps.filter((step) => step.vn!.iso <= nowIso).reduce((sum, step) => sum + step.amount, 0);
  const fee = Math.min(charged, booking.price);
  const next = steps.find((step) => step.vn!.iso > nowIso);
  return {
    fee,
    refund: booking.price - fee,
    freeUntil: fee === 0 && next ? { time: next.vn!.time, date: next.vn!.date } : null,
    refundable,
  };
}

// Đơn đã huỷ: LiteAPI ghi số tiền đã hoàn, phí = giá − tiền hoàn
export function cancelOutcome(booking: Booking) {
  if (!isCancelled(booking)) return null;
  const refund = booking.amountRefunded ?? 0;
  return {
    refund,
    fee: Math.max(booking.price - refund, 0),
    at: booking.cancelledAt ? gmtToVietnam(booking.cancelledAt) : null,
  };
}
