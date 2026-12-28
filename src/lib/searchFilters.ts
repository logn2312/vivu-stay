import type { SearchHotel } from "@/services/liteApi";

// Bộ lọc, sắp xếp, phân trang của trang /search. Tất cả nằm trên URL cạnh tham số tìm kiếm:
// /search?city=…&stars=4,5&score=8&facilities=pool,wifi&meal=breakfast&free=1&minPrice=…&maxPrice=…&sort=price_asc&page=2&view=map

export const PAGE_SIZE = 20;

export const SORTS = {
  recommended: "Phù hợp nhất",
  price_asc: "Giá thấp → cao",
  price_desc: "Giá cao → thấp",
  rating: "Điểm đánh giá",
  stars: "Hạng sao",
} as const;
export type SortKey = keyof typeof SORTS;

export const SCORE_OPTIONS = [
  { value: 9, label: "Xuất sắc: từ 9" },
  { value: 8, label: "Rất tốt: từ 8" },
  { value: 7, label: "Tốt: từ 7" },
  { value: 6, label: "Dễ chịu: từ 6" },
] as const;

// LiteAPI có 820 tiện nghi, nhiều mã cùng nghĩa ("Parking", "Free Parking"...). Gom thành nhóm;
// khách sạn có một mã bất kỳ trong nhóm là đạt. Mã chọn theo tần suất ở 161 khách sạn Đà Nẵng (28/12/2026).
export const FACILITY_GROUPS = [
  { key: "wifi", label: "Wifi miễn phí", ids: [107] },
  { key: "pool", label: "Hồ bơi", ids: [301, 104, 192] },
  { key: "parking", label: "Chỗ đỗ xe", ids: [2, 46, 161, 181] },
  { key: "restaurant", label: "Nhà hàng", ids: [3] },
  { key: "gym", label: "Phòng gym", ids: [492, 11, 723] },
  { key: "spa", label: "Spa", ids: [54, 236, 557, 1102] },
  { key: "airport", label: "Đưa đón sân bay", ids: [17, 209, 210, 140, 691] },
  { key: "beach", label: "Gần biển", ids: [302, 146, 114] },
  { key: "family", label: "Phòng gia đình", ids: [28] },
] as const;
export type FacilityKey = (typeof FACILITY_GROUPS)[number]["key"];

export interface Filters {
  minPrice: number | null; // tổng giá cả kỳ nghỉ, VND
  maxPrice: number | null;
  stars: number[];
  minScore: number | null;
  facilities: FacilityKey[];
  breakfast: boolean; // gửi lên LiteAPI (boardType)
  freeCancel: boolean; // gửi lên LiteAPI (refundableRatesOnly)
}

export const EMPTY_FILTERS: Filters = {
  minPrice: null,
  maxPrice: null,
  stars: [],
  minScore: null,
  facilities: [],
  breakfast: false,
  freeCancel: false,
};

// Tên tham số trên URL của từng bộ lọc, dùng để xoá hết bộ lọc mà giữ nguyên tìm kiếm
export const FILTER_PARAMS = ["minPrice", "maxPrice", "stars", "score", "facilities", "meal", "free"] as const;

const positive = (value: string | null) => {
  const n = Number(value);
  return value && Number.isFinite(n) && n > 0 ? n : null;
};

// URL sai (stars=9, sort=abc...) thì bỏ qua phần sai, không báo lỗi
export function parseFilters(params: URLSearchParams): Filters {
  const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  const facilityKeys = FACILITY_GROUPS.map((g) => g.key as string);
  const score = positive(params.get("score"));
  return {
    minPrice: positive(params.get("minPrice")),
    maxPrice: positive(params.get("maxPrice")),
    stars: list("stars").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 5),
    minScore: SCORE_OPTIONS.some((o) => o.value === score) ? score : null,
    facilities: list("facilities").filter((k): k is FacilityKey => facilityKeys.includes(k)),
    breakfast: params.get("meal") === "breakfast",
    freeCancel: params.get("free") === "1",
  };
}

// Đổi một phần bộ lọc thành tham số URL; null = xoá tham số đó
export function filterParams(patch: Partial<Filters>): Record<string, string | null> {
  const out: Record<string, string | null> = {};
  const join = (values: (string | number)[]) => (values.length ? values.join(",") : null);
  if ("minPrice" in patch) out.minPrice = patch.minPrice ? String(patch.minPrice) : null;
  if ("maxPrice" in patch) out.maxPrice = patch.maxPrice ? String(patch.maxPrice) : null;
  if (patch.stars) out.stars = join([...patch.stars].sort());
  if ("minScore" in patch) out.score = patch.minScore ? String(patch.minScore) : null;
  if (patch.facilities) out.facilities = join(patch.facilities);
  if ("breakfast" in patch) out.meal = patch.breakfast ? "breakfast" : null;
  if ("freeCancel" in patch) out.free = patch.freeCancel ? "1" : null;
  return out;
}

export function countActiveFilters(f: Filters) {
  return (
    (f.minPrice || f.maxPrice ? 1 : 0) +
    f.stars.length +
    (f.minScore ? 1 : 0) +
    f.facilities.length +
    (f.breakfast ? 1 : 0) +
    (f.freeCancel ? 1 : 0)
  );
}

export function parseSort(value: string | null): SortKey {
  return value && value in SORTS ? (value as SortKey) : "recommended";
}

export function parsePage(value: string | null) {
  const n = Number(value);
  return Number.isInteger(n) && n > 1 ? n : 1;
}

// Lọc trên trình duyệt. Bữa sáng và huỷ miễn phí đã lọc ở LiteAPI nên không lọc lại ở đây.
// facilityIds chỉ có khi đang lọc tiện nghi (lấy thêm từ /data/hotels)
export function applyFilters(hotels: SearchHotel[], f: Filters, facilityIds?: Map<string, Set<number>>) {
  const groups = FACILITY_GROUPS.filter((g) => f.facilities.includes(g.key));
  return hotels.filter((h) => {
    if (f.minPrice && h.price < f.minPrice) return false;
    if (f.maxPrice && h.price > f.maxPrice) return false;
    if (f.stars.length && !f.stars.includes(Math.floor(h.stars))) return false;
    if (f.minScore && h.rating < f.minScore) return false;
    if (groups.length) {
      const ids = facilityIds?.get(h.id);
      if (!ids || !groups.every((g) => g.ids.some((id) => ids.has(id)))) return false;
    }
    return true;
  });
}

// "Phù hợp nhất": điểm trung bình có trọng số (Bayesian average). Khách sạn ít đánh giá bị kéo về
// điểm trung bình chung, nên 10 điểm từ 3 đánh giá không vượt được 9,5 điểm từ 2.000 đánh giá.
const PRIOR_REVIEWS = 200;

export function sortHotels(hotels: SearchHotel[], sort: SortKey) {
  const list = [...hotels];
  switch (sort) {
    case "price_asc":
      return list.sort((a, b) => a.price - b.price);
    case "price_desc":
      return list.sort((a, b) => b.price - a.price);
    case "rating":
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case "stars":
      return list.sort((a, b) => b.stars - a.stars || b.rating - a.rating);
    default: {
      const rated = list.filter((h) => h.reviewCount > 0);
      const mean = rated.reduce((sum, h) => sum + h.rating, 0) / (rated.length || 1);
      const weighted = (h: SearchHotel) => (h.reviewCount * h.rating + PRIOR_REVIEWS * mean) / (h.reviewCount + PRIOR_REVIEWS);
      return list.sort((a, b) => weighted(b) - weighted(a));
    }
  }
}

export function priceRange(hotels: SearchHotel[]) {
  if (!hotels.length) return null;
  const prices = hotels.map((h) => h.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}
