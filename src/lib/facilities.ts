import type { Facility } from "@/types/lite";

// Tên tiện nghi LiteAPI chỉ có tiếng Anh (bản dịch của /data/facilities không có tiếng Việt).
// Dịch tay những mã hay gặp nhất: đếm trên 161 khách sạn Đà Nẵng có giá (28/12/2026).
// Mã không có ở đây vẫn hiện tên tiếng Anh, gắn lang="en" để trình đọc màn hình đọc đúng giọng.
interface FacilityInfo {
  label: string;
  icon: string; // lớp bootstrap-icons
  highlight?: number; // có số: được chọn hiện ở phần tóm tắt, số nhỏ hiện trước
  group?: string; // các mã cùng nghĩa (3 loại hồ bơi) chỉ hiện một ở phần tóm tắt
}

const FACILITIES: Record<number, FacilityInfo> = {
  107: { label: "Wi-Fi miễn phí", icon: "bi-wifi", highlight: 1, group: "wifi" },
  47: { label: "Có Wi-Fi", icon: "bi-wifi", highlight: 2, group: "wifi" },
  301: { label: "Hồ bơi", icon: "bi-water", highlight: 3, group: "pool" },
  104: { label: "Hồ bơi ngoài trời", icon: "bi-water", highlight: 4, group: "pool" },
  192: { label: "Hồ bơi trong nhà", icon: "bi-water", highlight: 5, group: "pool" },
  46: { label: "Đỗ xe miễn phí", icon: "bi-p-square", highlight: 6, group: "parking" },
  2: { label: "Chỗ đỗ xe", icon: "bi-p-square", highlight: 7, group: "parking" },
  3: { label: "Nhà hàng", icon: "bi-shop", highlight: 8 },
  492: { label: "Phòng gym", icon: "bi-heart-pulse", highlight: 9, group: "gym" },
  11: { label: "Phòng gym", icon: "bi-heart-pulse", highlight: 10, group: "gym" },
  54: { label: "Spa", icon: "bi-flower1", highlight: 11 },
  17: { label: "Đưa đón sân bay", icon: "bi-airplane", highlight: 12 },
  109: { label: "Điều hoà", icon: "bi-snow", highlight: 13 },
  8: { label: "Lễ tân 24 giờ", icon: "bi-clock-history", highlight: 14 },
  28: { label: "Phòng gia đình", icon: "bi-people", highlight: 15 },
  7: { label: "Quầy bar", icon: "bi-cup-straw", highlight: 16 },
  5: { label: "Phục vụ tại phòng", icon: "bi-bell" },
  48: { label: "Thang máy", icon: "bi-buildings" },
  491: { label: "Thang máy", icon: "bi-buildings" },
  91: { label: "Giữ hành lý", icon: "bi-suitcase2" },
  16: { label: "Phòng không hút thuốc", icon: "bi-ban" },
  108: { label: "Không hút thuốc toàn khách sạn", icon: "bi-ban" },
  110: { label: "Khu vực hút thuốc riêng", icon: "bi-check2" },
  44: { label: "Dịch vụ ủi đồ", icon: "bi-check2" },
  22: { label: "Giặt là", icon: "bi-check2" },
  23: { label: "Giặt khô", icon: "bi-check2" },
  158: { label: "Dọn phòng hằng ngày", icon: "bi-check2" },
  124: { label: "Dịch vụ concierge", icon: "bi-bell" },
  51: { label: "Két an toàn", icon: "bi-lock" },
  420: { label: "Ra vào bằng thẻ từ", icon: "bi-lock" },
  418: { label: "An ninh 24 giờ", icon: "bi-shield-check" },
  423: { label: "Camera ở khu vực chung", icon: "bi-shield-check" },
  424: { label: "Camera bên ngoài", icon: "bi-shield-check" },
  421: { label: "Chuông báo an ninh", icon: "bi-shield-check" },
  422: { label: "Báo khói", icon: "bi-fire" },
  425: { label: "Bình chữa cháy", icon: "bi-fire" },
  459: { label: "Hộp sơ cứu", icon: "bi-shield-check" },
  304: { label: "Xe đưa đón", icon: "bi-bus-front" },
  129: { label: "Xe đưa đón (có phí)", icon: "bi-bus-front" },
  140: { label: "Đưa đón sân bay (có phí)", icon: "bi-airplane" },
  209: { label: "Đón tại sân bay", icon: "bi-airplane" },
  210: { label: "Tiễn ra sân bay", icon: "bi-airplane" },
  78: { label: "Quầy tour", icon: "bi-geo-alt" },
  15: { label: "Sân hiên", icon: "bi-sun" },
  220: { label: "Ghế tắm nắng", icon: "bi-sun" },
  461: { label: "Thanh toán không dùng tiền mặt", icon: "bi-credit-card" },
  53: { label: "Đổi ngoại tệ", icon: "bi-cash-coin" },
  6: { label: "Phòng họp, tiệc", icon: "bi-briefcase" },
  81: { label: "Fax, photocopy", icon: "bi-briefcase" },
  64: { label: "Phòng cách âm", icon: "bi-check2" },
  143: { label: "Phòng khách chung, TV", icon: "bi-tv" },
};

export interface FacilityView {
  id: number;
  label: string;
  icon: string;
  translated: boolean;
}

export function describeFacility(f: Facility): FacilityView {
  const info = FACILITIES[f.facilityId];
  return info
    ? { id: f.facilityId, label: info.label, icon: info.icon, translated: true }
    : { id: f.facilityId, label: f.name, icon: "bi-check2", translated: false };
}

// Mỗi tên chỉ hiện một lần: LiteAPI có cả "Fitness facilities" và "Fitness center" cùng nghĩa
function uniqueByLabel(list: FacilityView[]) {
  const seen = new Set<string>();
  return list.filter((f) => !seen.has(f.label) && seen.add(f.label));
}

// Phần tóm tắt: các tiện nghi khách hay tìm nhất mà khách sạn có, mỗi nhóm một mục
export function highlightFacilities(facilities: Facility[], limit = 8) {
  const groups = new Set<string>();
  const ranked = facilities
    .filter((f) => FACILITIES[f.facilityId]?.highlight)
    .sort((a, b) => FACILITIES[a.facilityId].highlight! - FACILITIES[b.facilityId].highlight!)
    .filter((f) => {
      const group = FACILITIES[f.facilityId].group;
      if (!group) return true;
      if (groups.has(group)) return false;
      groups.add(group);
      return true;
    })
    .map(describeFacility);
  return uniqueByLabel(ranked).slice(0, limit);
}

// Danh sách đầy đủ: bản đã dịch lên trước
export function allFacilities(facilities: Facility[]) {
  const list = facilities.map(describeFacility);
  return uniqueByLabel([...list.filter((f) => f.translated), ...list.filter((f) => !f.translated)]);
}
