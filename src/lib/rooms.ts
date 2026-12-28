import type { HotelRates, Rate, Room, RoomType } from "@/types/lite";
import { gmtToVietnam } from "./date";

// Biến kết quả tìm giá của MỘT khách sạn thành bảng "loại phòng → các lựa chọn".
// Tìm giá với roomMapping: true thì mỗi giá có mappedRoomId = Room.id của /data/hotel,
// nhờ đó lấy được ảnh, giường, diện tích của phòng (giá thôi thì chỉ có tên viết hoa lộn xộn).

export interface CancelInfo {
  refundable: boolean;
  freeUntil?: { time: string; date: string; iso: string }; // giờ Việt Nam
}

export interface RoomOption {
  offerId: string; // gửi đi khi giữ giá ở bước đặt phòng
  boardType: string;
  boardLabel: string;
  cancel: CancelInfo;
  price: number; // tổng cả kỳ nghỉ, mọi phòng
  payAtHotel: number; // thuế, phí chưa gồm trong giá, trả tại khách sạn
  maxOccupancy: number; // số khách tối đa của mỗi phòng
}

export interface RoomGroup {
  roomId: number;
  name: string;
  room?: Room; // không tìm thấy trong /data/hotel thì chỉ có tên từ giá
  options: RoomOption[];
  minPrice: number;
}

const BOARD_LABELS: Record<string, string> = {
  RO: "Chỉ phòng",
  BI: "Bao gồm bữa sáng",
  BB: "Bao gồm bữa sáng",
  HB: "Bữa sáng và bữa tối",
  FB: "Ba bữa mỗi ngày",
  AI: "Trọn gói ăn uống",
};

export function boardLabel(boardType: string, boardName: string) {
  return BOARD_LABELS[boardType] ?? boardName;
}

// Có phòng không hoàn tiền thì cả gói không hoàn tiền.
// Hạn huỷ miễn phí = mốc sớm nhất bắt đầu tính phí (amount > 0), đổi từ GMT sang giờ Việt Nam.
export function cancelInfo(rates: Rate[]): CancelInfo {
  const refundable = rates.every((r) => r.cancellationPolicies?.refundableTag === "RFN");
  if (!refundable) return { refundable: false };
  const deadlines = rates
    .flatMap((r) => r.cancellationPolicies.cancelPolicyInfos ?? [])
    .filter((p) => p.amount > 0)
    .map((p) => gmtToVietnam(p.cancelTime))
    .filter((d) => d !== null)
    .sort((a, b) => a.iso.localeCompare(b.iso));
  return deadlines.length ? { refundable, freeUntil: deadlines[0] } : { refundable };
}

function toOption(rt: RoomType): RoomOption {
  const first = rt.rates[0];
  const payAtHotel = rt.rates
    .flatMap((r) => r.retailRate.taxesAndFees ?? [])
    .filter((t) => !t.included)
    .reduce((sum, t) => sum + t.amount, 0);
  return {
    offerId: rt.offerId,
    boardType: first.boardType,
    boardLabel: boardLabel(first.boardType, first.boardName),
    cancel: cancelInfo(rt.rates),
    price: rt.offerRetailRate.amount,
    payAtHotel,
    maxOccupancy: Math.min(...rt.rates.map((r) => r.maxOccupancy)),
  };
}

// Cùng phòng, cùng bữa ăn, cùng loại huỷ (nhiều nhà cung cấp bán cùng một thứ): chỉ giữ giá rẻ nhất
function dedupe(options: RoomOption[]) {
  const best = new Map<string, RoomOption>();
  for (const o of options) {
    const key = `${o.boardType}|${o.cancel.refundable}|${o.cancel.freeUntil?.iso ?? ""}`;
    const current = best.get(key);
    if (!current || o.price < current.price) best.set(key, o);
  }
  return [...best.values()].sort((a, b) => a.price - b.price);
}

export function groupRooms(rates: HotelRates | undefined, rooms: Room[]): RoomGroup[] {
  if (!rates) return [];
  const byId = new Map(rooms.map((r) => [r.id, r]));
  const groups = new Map<number, RoomOption[]>();
  const names = new Map<number, string>();

  for (const rt of rates.roomTypes) {
    const first = rt.rates[0];
    if (!first) continue;
    const roomId = first.mappedRoomId ?? 0; // 0: giá không ghép được với phòng nào
    groups.set(roomId, [...(groups.get(roomId) ?? []), toOption(rt)]);
    if (!names.has(roomId)) names.set(roomId, first.name);
  }

  return [...groups.entries()]
    .map(([roomId, options]) => {
      const room = byId.get(roomId);
      const list = dedupe(options);
      return { roomId, name: room?.roomName ?? names.get(roomId) ?? "Phòng", room, options: list, minPrice: list[0].price };
    })
    .sort((a, b) => a.minPrice - b.minPrice);
}

// "1 giường đôi lớn" từ bedTypes; LiteAPI ghi tiếng Anh nên dịch các loại hay gặp
const BED_LABELS: Record<string, string> = {
  "double bed": "giường đôi",
  "large double bed": "giường đôi lớn",
  "extra-large double bed": "giường đôi cực lớn",
  "king bed": "giường King",
  "queen bed": "giường Queen",
  "twin bed": "giường đơn",
  "single bed": "giường đơn",
  "sofa bed": "giường sofa",
  "bunk bed": "giường tầng",
  futon: "nệm futon",
};

export function bedSummary(room?: Room) {
  if (!room?.bedTypes?.length) return "";
  const beds = room.bedTypes.map((b) => {
    const key = b.bedType.toLowerCase().replace(/\s*\(.*\)$/, ""); // "Extra-large double bed (Super-king size)"
    return `${b.quantity} ${BED_LABELS[key] ?? b.bedType.toLowerCase()}`;
  });
  return beds.join(room.bedRelation === "AND" ? " và " : " hoặc ");
}
