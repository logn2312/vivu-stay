// Type cho dữ liệu LiteAPI. Chỉ khai báo trường app dùng; mẫu thật ở docs/api-mau/

// ===== Dùng chung =====
export interface LiteResponse<T> {
  data: T;
  sandbox?: boolean;
}

export interface LiteError {
  error: {
    code: number;
    message: string;
    description?: string;
  };
}

export interface Money {
  amount: number;
  currency: string;
}

// ===== Danh sách khách sạn: GET /data/hotels =====
export interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string; // mã quốc gia viết thường, ví dụ "vn"
  latitude: number;
  longitude: number;
  stars: number; // API chi tiết gọi là starRating
  rating: number; // điểm trên thang 10
  reviewCount: number;
  main_photo: string;
  thumbnail: string;
  facilityIds: number[];
}

export interface HotelListResponse extends LiteResponse<Hotel[]> {
  hotelIds: string[] | ""; // không có kết quả thì là chuỗi rỗng
  total: number;
}

// ===== Chi tiết khách sạn: GET /data/hotel =====
export interface HotelImage {
  url: string;
  urlHd: string;
  caption: string;
  defaultImage: boolean;
}

export interface Facility {
  facilityId: number;
  name: string;
}

export interface BedType {
  quantity: number;
  bedType: string;
  bedSize: string;
}

export interface RoomPhoto {
  url: string;
  hd_url: string;
  mainPhoto: boolean;
}

export interface Room {
  id: number;
  roomName: string;
  description: string;
  roomSizeSquare: number;
  roomSizeUnit: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedTypes: BedType[];
  photos: RoomPhoto[];
}

export interface CheckinCheckoutTimes {
  checkin_start: string; // dạng "02:00 PM"
  checkin_end: string;
  checkout: string;
}

// Mẫu sandbox trả mảng rỗng, kiểm tra lại khi gặp khách sạn có chính sách
export interface HotelPolicy {
  name: string;
  description: string;
}

export interface HotelDetail {
  id: string;
  name: string;
  hotelDescription: string; // HTML
  address: string;
  city: string;
  country: string;
  starRating: number;
  rating: number;
  reviewCount: number;
  main_photo: string;
  location: { latitude: number; longitude: number };
  checkinCheckoutTimes: CheckinCheckoutTimes;
  hotelImages: HotelImage[];
  facilities: Facility[];
  rooms: Room[];
  policies: HotelPolicy[];
}

// ===== Đánh giá và thành phố =====
export interface LiteReview {
  reviewId: number;
  averageScore: number;
  name: string;
  country: string;
  date: string; // ISO
  headline: string;
  pros: string;
  cons: string;
}

export interface ReviewListResponse extends LiteResponse<LiteReview[]> {
  total: number;
}

export interface City {
  city: string;
}

// ===== Tìm giá: POST /hotels/rates =====
export interface Occupancy {
  adults: number;
  children?: number[]; // tuổi từng trẻ, ví dụ [5, 8]
}

// Gửi hotelIds HOẶC cityName + countryCode
export interface RatesRequest {
  hotelIds?: string[];
  cityName?: string;
  countryCode?: string;
  checkin: string; // "YYYY-MM-DD"
  checkout: string;
  currency: string;
  guestNationality: string;
  occupancies: Occupancy[];
  maxRatesPerHotel?: number; // 1: chỉ lấy giá rẻ nhất mỗi khách sạn, response nhẹ hơn ~6 lần
  refundableRatesOnly?: boolean; // chỉ giá huỷ được (RFN)
  boardType?: BoardType; // chỉ giá có bữa ăn này
  timeout?: number; // số giây tối đa LiteAPI chờ các nhà cung cấp
}

export type RefundableTag = "RFN" | "NRFN"; // hoàn tiền được / không hoàn
export type BoardType = "RO" | "BI" | "HB" | "FB"; // chỉ phòng / ăn sáng / 2 bữa / 3 bữa

export interface CancelPolicyInfo {
  cancelTime: string; // "2027-01-15 10:00:00" giờ GMT, không phải ISO
  amount: number;
  currency: string;
  type: string;
  timezone: string;
}

export interface CancellationPolicies {
  cancelPolicyInfos: CancelPolicyInfo[];
  refundableTag: RefundableTag;
}

export interface Rate {
  rateId: string;
  name: string;
  maxOccupancy: number;
  boardType: BoardType;
  boardName: string;
  retailRate: {
    total: Money[]; // mảng, giá nằm ở total[0].amount
  };
  cancellationPolicies: CancellationPolicies;
}

export interface RoomType {
  offerId: string;
  offerRetailRate: Money;
  rates: Rate[];
}

export interface HotelRates {
  hotelId: string;
  roomTypes: RoomType[];
}

// Thông tin khách sạn kèm theo response tìm giá (đã thử 28/12/2026). Tên trường khác /data/hotels:
// city_name, review_count; không có facilityIds
export interface RatesHotel {
  id: string;
  name: string;
  main_photo: string;
  thumbnail: string;
  address: string;
  country_code: string;
  city_name: string;
  latitude: number;
  longitude: number;
  rating: number;
  stars: number;
  review_count: number;
}

// Không còn phòng: HTTP 200 nhưng có error { code: 2001, message: "no availability found" }
export interface RatesResponse {
  data?: HotelRates[];
  hotels?: RatesHotel[];
  error?: LiteError["error"];
}

// ===== Giữ giá: POST /rates/prebook =====
export interface Prebook {
  prebookId: string;
  offerId: string;
  hotelId: string;
  price: number;
  currency: string;
  checkin: string;
  checkout: string;
  priceDifferencePercent: number;
  cancellationChanged: boolean;
  boardChanged: boolean;
  roomTypes: { rates: Rate[] }[];
}

// ===== Đơn đặt phòng: chưa có mẫu, viết theo mục 8.1, kiểm tra lại ở thẻ Checkout =====
export type BookingStatus = "CONFIRMED" | "CANCELLED" | "CANCELLED_WITH_CHARGES";

export interface BookingHolder {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface Booking {
  bookingId: string;
  status: BookingStatus;
  checkin: string;
  checkout: string;
  price: number;
  currency: string;
  hotel: { hotelId: string; name: string };
  bookedRooms: { roomType: { name: string }; adults: number; children: number }[];
  holder: BookingHolder;
  cancellationPolicies: CancellationPolicies;
  createdAt: string;
}

export interface CancelResult {
  status: BookingStatus;
  cancellation_fee: number;
  refund_amount: number;
}
