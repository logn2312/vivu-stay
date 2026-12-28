import type { Destination } from "@/types/app";
import type { City } from "@/types/lite";
import { cityLabel, isKnownCity } from "./cityNames";
import { normalizeSearch } from "./text";

// Gợi ý thành phố dùng chung cho ô Điểm đến ở thanh tìm kiếm và ô chọn thành phố ở trang quản trị.
// Danh sách 1.215 thành phố tải một lần rồi lọc ngay trên trình duyệt, không gọi API mỗi lần gõ.
export interface CityOption {
  city: string; // tên LiteAPI, gửi lên API
  label: string; // tên hiển thị, có dấu nếu biết
  featured: boolean; // điểm đến nổi bật
  key: string; // chuỗi đã bỏ dấu để so khớp
}

// Điểm đến nổi bật đứng trước (tên do admin đặt), sau đó là các thành phố còn lại của LiteAPI
export function buildCityOptions(cities: City[], destinations: Destination[]): CityOption[] {
  const featured = destinations.map((d) => ({ city: d.cityName, label: d.displayName, featured: true }));
  const featuredSet = new Set(featured.map((o) => o.city));
  const others = cities.filter((c) => !featuredSet.has(c.city)).map((c) => ({ city: c.city, label: cityLabel(c.city), featured: false }));
  return [...featured, ...others].map((o) => ({ ...o, key: normalizeSearch(`${o.label} ${o.city}`) }));
}

// Gõ "da", "đà" hay "DA" đều ra Đà Nẵng, Đà Lạt…
// Xếp hạng: khớp đầu tên > khớp đầu một từ > chứa; cùng hạng thì điểm nổi bật, thành phố quen thuộc lên trước
export function matchCityOptions(options: CityOption[], query: string, max: number) {
  const q = normalizeSearch(query);
  if (!q) return options.filter((o) => o.featured).slice(0, max);
  const rank = (o: CityOption) =>
    (o.key.startsWith(q) ? 0 : o.key.includes(` ${q}`) ? 1 : 2) * 3 + (o.featured ? 0 : isKnownCity(o.city) ? 1 : 2);
  return options
    .filter((o) => o.key.includes(q))
    .sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label, "vi"))
    .slice(0, max);
}

// Chữ gõ trùng hẳn tên hiển thị hoặc tên LiteAPI của một thành phố
export function findExactCity(options: CityOption[], text: string) {
  const q = normalizeSearch(text);
  return options.find((o) => normalizeSearch(o.label) === q || normalizeSearch(o.city) === q);
}
