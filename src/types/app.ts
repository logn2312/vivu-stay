// Type cho Mock API, theo mục 8.3 báo cáo

export type Role = "USER" | "ADMIN";
export type UserStatus = "ACTIVE" | "LOCKED";

// Không có passwordHash: mật khẩu không bao giờ được gửi ra giao diện
export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string; // mã quốc gia ISO 2 chữ, dùng làm guestNationality khi tìm giá
  birthday?: string; // "1998-08-15"; tài khoản cũ có thể chưa có
  avatar: string; // data URL ảnh đã nén, chuỗi rỗng nếu chưa có
  role: Role;
  status: UserStatus;
  createdAt: string;
}

// ===== Khung phản hồi =====
export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  content: T; // lỗi thì content là null
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

// Mọi lỗi (LiteAPI, Mock API, mất mạng) đều được chuẩn hoá về dạng này
export interface AppError {
  status: number; // 0 khi không có phản hồi từ máy chủ
  message: string;
  code?: number; // mã lỗi riêng của LiteAPI, ví dụ 4005: đã có đơn với clientReference này
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

// ===== Các bảng =====
export interface Review {
  id: string;
  userId: string;
  hotelId: string; // mã LiteAPI
  bookingId: string; // mã LiteAPI
  score: number;
  headline: string;
  pros: string;
  cons: string;
  hidden: boolean; // admin ẩn thì không hiện ở trang khách sạn
  createdAt: string;
  updatedAt?: string;
}

export interface BookingOccupancy {
  adults: number;
  childrenAges: number[];
}

// Liên kết đơn LiteAPI ↔ tài khoản. Lưu thêm số khách từng phòng vì sandbox trả số khách lệch phòng
export interface BookingLink {
  bookingId: string;
  userId: string;
  hotelId: string;
  hotelName: string;
  checkin: string;
  checkout: string;
  occupancies: BookingOccupancy[];
  createdAt: string;
  cancelledAt?: string; // ghi lại khi huỷ: Mock API dựa vào đây để không cho đánh giá đơn đã huỷ
}

export interface Destination {
  id: string;
  cityName: string; // tên chuẩn của LiteAPI, không dấu, ví dụ "Da Nang"
  displayName: string; // tên hiển thị có dấu, ví dụ "Đà Nẵng"
  countryCode: string;
  image: string;
  description: string;
  order: number;
}

export interface WishlistItem {
  userId: string;
  hotelId: string;
  createdAt: string;
}

// Đánh giá hiển thị ở trang khách sạn: không lộ userId, kèm tên người viết
export interface PublicReview {
  id: string;
  hotelId: string;
  score: number;
  headline: string;
  pros: string;
  cons: string;
  createdAt: string;
  author: { fullName: string; avatar: string; nationality: string };
}
