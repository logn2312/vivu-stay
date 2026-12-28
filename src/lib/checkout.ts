import type { CheckoutInput, CheckoutValues } from "@/schemas/checkout";
import type { BookingOccupancy, User } from "@/types/app";
import type { BookRequest, CancelPolicyInfo, HotelDetail, Prebook, PrebookRate, Room, TaxOrFee } from "@/types/lite";
import { gmtToVietnam, nightsBetween, to24h } from "./date";
import { boardLabel, cancelInfo, type CancelInfo } from "./rooms";
import { guestsLabel } from "./searchParams";
import { removeDiacritics } from "./text";

// Hàm thuần cho luồng đặt phòng: không gọi API, không dính React.

// "Nguyễn Văn An" → họ "NGUYEN", tên đệm và tên "VAN AN" (không dấu, viết hoa như trên hộ chiếu)
export function splitFullName(fullName: string) {
  const words = removeDiacritics(fullName).trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (words.length < 2) return { lastName: "", firstName: words[0] ?? "" };
  return { lastName: words[0], firstName: words.slice(1).join(" ") };
}

// Giá trị ban đầu của form: tự điền người đặt từ hồ sơ, phòng 1 mặc định là người đặt ở
export function checkoutDefaults(user: User | null, rooms: number): CheckoutInput {
  return {
    holder: { ...splitFullName(user?.fullName ?? ""), email: user?.email ?? "", phone: user?.phone ?? "" },
    guests: Array.from({ length: rooms }, (_, i) =>
      i === 0 ? { sameAsHolder: true, lastName: "", firstName: "" } : { sameAsHolder: false, lastName: "", firstName: "" },
    ),
    remarks: "",
    agree: false,
  };
}

// LiteAPI nhận số điện thoại dạng quốc tế: "0901234567" → "+84901234567"
export function toInternationalPhone(phone: string) {
  return phone.startsWith("0") ? `+84${phone.slice(1)}` : phone;
}

export function prebookRates(prebook: Prebook) {
  return prebook.roomTypes.flatMap((rt) => rt.rates).sort((a, b) => a.occupancyNumber - b.occupancyNumber);
}

export function occupanciesOf(prebook: Prebook): BookingOccupancy[] {
  return prebookRates(prebook).map((r) => ({ adults: r.adultCount, childrenAges: r.childrenAges ?? [] }));
}

// Dữ liệu gửi POST /rates/book. Yêu cầu đặc biệt gửi cho mọi phòng (thường là "phòng cạnh nhau", "tầng cao")
export function buildBookRequest(values: CheckoutValues, prebook: Prebook, clientReference: string): BookRequest {
  const contact = { email: values.holder.email, phone: toInternationalPhone(values.holder.phone) };
  const holder = { firstName: values.holder.firstName, lastName: values.holder.lastName, ...contact };
  return {
    prebookId: prebook.prebookId,
    clientReference,
    holder,
    guests: prebookRates(prebook).map((rate, i) => {
      const guest = values.guests[i];
      const name = !guest || guest.sameAsHolder ? holder : guest;
      return { occupancyNumber: rate.occupancyNumber, firstName: name.firstName, lastName: name.lastName, ...contact, remarks: values.remarks };
    }),
    payment: { method: "ACC_CREDIT_CARD" },
  };
}

// Tổng giá tách thành tiền phòng + thuế phí đã gồm; phí chưa gồm thì trả tại khách sạn
export function priceBreakdown(total: number, rates: { retailRate?: { taxesAndFees?: TaxOrFee[] | null } }[]) {
  const fees = rates.flatMap((r) => r.retailRate?.taxesAndFees ?? []);
  const taxes = fees.filter((f) => f.included).reduce((sum, f) => sum + f.amount, 0);
  const payAtHotel = fees.filter((f) => !f.included).reduce((sum, f) => sum + f.amount, 0);
  return { total, taxes, room: total - taxes, payAtHotel };
}

// Tên phòng đẹp lấy từ /data/hotel theo mappedRoomId; không có thì đổi "GRAND PREMIUM ROOM" → "Grand Premium Room"
export function roomDisplayName(rateName: string, mappedRoomId: number | undefined, rooms: Room[] | undefined) {
  const room = rooms?.find((r) => r.id === mappedRoomId);
  if (room) return room.roomName;
  return rateName.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());
}

export interface CancelStep {
  kind: "free" | "fee";
  time: string; // giờ Việt Nam "17:00"
  date: string; // "11/01/2027"
  amount: number; // phí huỷ từ mốc này (0 với bước miễn phí)
}

// Các mốc huỷ theo giờ Việt Nam: "Huỷ miễn phí trước 17:00 ngày 11/01" rồi "Từ 17:00 ngày 11/01: phí 2.678.382 ₫".
// Đơn nhiều phòng thì mỗi phòng có mốc riêng: cùng thời điểm thì cộng phí lại
export function cancelSteps(infos: CancelPolicyInfo[]): CancelStep[] {
  const byTime = new Map<string, { time: string; date: string; amount: number }>();
  for (const info of infos) {
    if (info.amount <= 0) continue;
    const vn = gmtToVietnam(info.cancelTime);
    if (!vn) continue;
    const current = byTime.get(vn.iso);
    byTime.set(vn.iso, { time: vn.time, date: vn.date, amount: (current?.amount ?? 0) + info.amount });
  }
  const fees = [...byTime.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);
  if (!fees.length) return [];
  return [{ kind: "free", time: fees[0].time, date: fees[0].date, amount: 0 }, ...fees.map((f) => ({ kind: "fee" as const, ...f }))];
}

// Có thay đổi so với lúc chọn phòng không: so với giá đã chọn nếu còn nhớ, không thì dựa vào cờ của LiteAPI
export function prebookChanges(prebook: Prebook, selectedPrice: number | undefined) {
  const priceChanged = selectedPrice !== undefined ? selectedPrice !== prebook.price : prebook.priceDifferencePercent !== 0;
  return {
    priceChanged,
    policyChanged: prebook.cancellationChanged,
    boardChanged: prebook.boardChanged,
    any: priceChanged || prebook.cancellationChanged || prebook.boardChanged,
  };
}

// Mọi thứ thẻ tóm tắt và bước xác nhận cần, tính một lần từ khách sạn + kết quả giữ giá
export interface CheckoutSummaryData {
  rates: PrebookRate[];
  rooms: { name: string; guests: string }[]; // từng phòng: "Grand Premium Room", "2 người lớn"
  nights: number;
  guests: string; // cả đơn: "3 người lớn, 1 trẻ em, 2 phòng"
  board: string;
  cancel: CancelInfo;
  cancelSteps: CancelStep[];
  price: ReturnType<typeof priceBreakdown>;
  checkinTime: string; // "14:00"
  checkoutTime: string;
}

export function describeCheckout(hotel: HotelDetail, prebook: Prebook): CheckoutSummaryData {
  const rates = prebookRates(prebook);
  const occupancies = rates.map((r) => ({ adults: r.adultCount, children: r.childrenAges ?? [] }));
  const boards = [...new Set(rates.map((r) => boardLabel(r.boardType, r.boardName)))];
  return {
    rates,
    rooms: rates.map((r, i) => ({ name: roomDisplayName(r.name, r.mappedRoomId, hotel.rooms), guests: guestsLabel([occupancies[i]]) })),
    nights: nightsBetween(prebook.checkin, prebook.checkout),
    guests: guestsLabel(occupancies),
    board: boards.join(" / "),
    cancel: cancelInfo(rates),
    cancelSteps: cancelSteps(rates.flatMap((r) => r.cancellationPolicies.cancelPolicyInfos ?? [])),
    price: priceBreakdown(prebook.price, rates),
    checkinTime: to24h(hotel.checkinCheckoutTimes?.checkin_start ?? ""),
    checkoutTime: to24h(hotel.checkinCheckoutTimes?.checkout ?? ""),
  };
}
