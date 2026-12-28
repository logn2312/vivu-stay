// Đổi dữ liệu đánh giá của LiteAPI (tiếng Anh, mã viết tắt) sang chữ hiển thị

const TRAVELLER_TYPES: Record<string, string> = {
  couple: "Cặp đôi",
  solo_traveller: "Đi một mình",
  family_with_children: "Gia đình có trẻ nhỏ",
  family_with_older_children: "Gia đình",
  extended_group: "Nhóm bạn",
  group: "Nhóm bạn",
  business: "Công tác",
};

export function travellerType(type: string) {
  return TRAVELLER_TYPES[type] ?? "";
}

// Intl.DisplayNames có sẵn trong trình duyệt: "vn" → "Việt Nam", "il" → "Israel"
let regionNames: Intl.DisplayNames | null = null;

export function countryName(code: string) {
  if (!code) return "";
  try {
    regionNames ??= new Intl.DisplayNames("vi", { type: "region" });
    return regionNames.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase(); // mã không hợp lệ
  }
}

// Tên các tiêu chí trong sentiment_analysis.categories
const CATEGORY_LABELS: Record<string, string> = {
  Cleanliness: "Sạch sẽ",
  Service: "Dịch vụ",
  Location: "Vị trí",
  "Room Quality": "Chất lượng phòng",
  Amenities: "Tiện nghi",
  "Value for Money": "Đáng giá tiền",
  "Food and Beverage": "Ăn uống",
  "Overall Experience": "Trải nghiệm chung",
};

export function categoryLabel(name: string) {
  return CATEGORY_LABELS[name] ?? name;
}

// Ngôn ngữ của đánh giá, để gắn lang cho trình đọc màn hình. "en-gb" → "en-GB"
export function langTag(language: string) {
  const [base, region] = language.split("-");
  return region ? `${base}-${region.toUpperCase()}` : base;
}
