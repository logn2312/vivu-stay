import type { SearchCriteria, SearchDraft } from "@/schemas/search";
import { addDays, isValidISODate, todayISO } from "./date";

// Tìm kiếm nằm trên URL để chia sẻ link, bấm quay lại hay tải lại trang vẫn giữ nguyên.
// /search?city=Da+Nang&checkin=2027-01-20&checkout=2027-01-23&rooms=2&adults=2,1&children=5-8,
//   adults:   số người lớn từng phòng, cách nhau bằng dấu phẩy
//   children: tuổi trẻ em từng phòng, phòng cách nhau bằng dấu phẩy, các bé trong phòng cách nhau bằng "-"

export function toSearchParams(c: SearchCriteria) {
  const params = new URLSearchParams({
    city: c.city,
    checkin: c.checkin,
    checkout: c.checkout,
    rooms: String(c.rooms.length),
    adults: c.rooms.map((r) => r.adults).join(","),
  });
  if (c.rooms.some((r) => r.children.length > 0)) {
    params.set("children", c.rooms.map((r) => r.children.join("-")).join(","));
  }
  return params.toString();
}

// Mặc định: nhận phòng sau 7 ngày, ở 2 đêm, 1 phòng 2 người lớn. Chỉ gọi trên trình duyệt.
export function defaultDraft(): SearchDraft {
  const checkin = addDays(todayISO(), 7);
  return { city: "", checkin, checkout: addDays(checkin, 2), rooms: [{ adults: 2, children: [] }] };
}

// Đọc URL thành bản nháp; phần nào thiếu hoặc sai định dạng thì lấy mặc định.
// Kết quả vẫn phải qua searchSchema trước khi gọi API.
export function fromSearchParams(params: URLSearchParams): SearchDraft {
  const fallback = defaultDraft();
  const checkin = params.get("checkin") ?? "";
  const checkout = params.get("checkout") ?? "";
  const datesOk = isValidISODate(checkin) && isValidISODate(checkout);

  const adults = (params.get("adults") ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
  const childGroups = (params.get("children") ?? "").split(",");
  const rooms = adults.length
    ? adults.map((a, i) => ({
        adults: a,
        children: (childGroups[i] ?? "").split("-").filter(Boolean).map(Number).filter(Number.isInteger),
      }))
    : fallback.rooms;

  return {
    city: params.get("city") ?? "",
    checkin: datesOk ? checkin : fallback.checkin,
    checkout: datesOk ? checkout : fallback.checkout,
    rooms,
  };
}
