import { useAuth } from "./useAuth";

// Quốc tịch gửi kèm khi tìm giá (guestNationality): giá LiteAPI có thể khác theo quốc tịch khách.
// Lấy từ hồ sơ (trang Tài khoản); khách chưa đăng nhập dùng Việt Nam
export function useGuestNationality() {
  const { user } = useAuth();
  return user?.nationality || "VN";
}
