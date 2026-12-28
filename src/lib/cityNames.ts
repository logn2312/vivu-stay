import type { Destination } from "@/types/app";

// LiteAPI đặt tên thành phố không dấu ("Hue"). Bảng này để hiện tên có dấu cho các thành phố hay tìm.
// Điểm đến nổi bật đã có displayName riêng (quản trị viên sửa được), nên ưu tiên displayName trước.
// Tên bên trái đã đối chiếu với danh sách GET /data/cities?countryCode=VN (1.215 thành phố).
const KNOWN_NAMES: Record<string, string> = {
  "Da Nang": "Đà Nẵng",
  "Hoi An": "Hội An",
  Hanoi: "Hà Nội",
  "Ho Chi Minh City": "TP. Hồ Chí Minh",
  "Nha Trang": "Nha Trang",
  "Da Lat": "Đà Lạt",
  "Phu Quoc": "Phú Quốc",
  "Sa Pa": "Sa Pa",
  Hue: "Huế",
  "Vung Tau": "Vũng Tàu",
  "Ha Long": "Hạ Long",
  "Quy Nhon": "Quy Nhơn",
  "Can Tho": "Cần Thơ",
  "Hai Phong": "Hải Phòng",
  "Phan Thiet": "Phan Thiết",
  "Mui Ne": "Mũi Né",
  "Ninh Binh": "Ninh Bình",
  "Buon Ma Thuot": "Buôn Ma Thuột",
  "Ha Giang": "Hà Giang",
  "Con Dao": "Côn Đảo",
  "Phong Nha": "Phong Nha",
  "Cat Ba": "Cát Bà",
  "Cam Ranh": "Cam Ranh",
  "Ho Tram": "Hồ Tràm",
  "Long Hai": "Long Hải",
  "Chau Doc": "Châu Đốc",
  "Dong Hoi": "Đồng Hới",
  "Tuy Hoa": "Tuy Hoà",
  "Quang Ngai": "Quảng Ngãi",
  "Lao Cai": "Lào Cai",
  "Mai Chau": "Mai Châu",
  "Moc Chau": "Mộc Châu",
  "Cao Bang": "Cao Bằng",
  "Ha Tien": "Hà Tiên",
  "Bao Loc": "Bảo Lộc",
  "Phan Rang": "Phan Rang",
  "Sam Son": "Sầm Sơn",
  "Cua Lo": "Cửa Lò",
  Vinh: "Vinh",
  Pleiku: "Pleiku",
};

export function isKnownCity(city: string) {
  return city in KNOWN_NAMES;
}

// Tên hiển thị của một thành phố LiteAPI
export function cityLabel(city: string, destinations: Destination[] = []) {
  return destinations.find((d) => d.cityName === city)?.displayName ?? KNOWN_NAMES[city] ?? city;
}
