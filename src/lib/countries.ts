import { countryName } from "./reviews";

// Quốc tịch chọn được trong hồ sơ: Việt Nam và các nước khách đến Việt Nam nhiều.
// LiteAPI nhận guestNationality là mã ISO 3166-1 hai chữ; giá có thể khác theo quốc tịch
export const NATIONALITY_CODES = [
  "VN", "AU", "CA", "CN", "DE", "FR", "GB", "HK", "ID", "IN", "IT", "JP", "KH", "KR",
  "LA", "MY", "NL", "NZ", "PH", "RU", "SE", "SG", "TH", "TW", "US",
] as const;

// Tên tiếng Việt lấy từ Intl.DisplayNames của trình duyệt, Việt Nam đứng đầu rồi xếp theo bảng chữ cái
export function nationalityOptions() {
  const [vn, ...rest] = NATIONALITY_CODES;
  const sorted = rest.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return [{ code: vn, name: countryName(vn) }, ...sorted];
}
