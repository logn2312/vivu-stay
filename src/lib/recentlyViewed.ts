import type { Hotel } from "@/types/lite";

// "Đã xem gần đây" lưu ngay trên trình duyệt (localStorage), không cần đăng nhập (mục 7.1 báo cáo).
// Lưu sẵn tên, ảnh, sao, điểm để trang chủ hiện thẻ ngay, không phải gọi lại LiteAPI.
export type RecentHotel = Pick<Hotel, "id" | "name" | "city" | "stars" | "rating" | "reviewCount" | "main_photo"> & { viewedAt: string };

const KEY = "vivu.recentlyViewed";
const MAX = 8;
const EMPTY: RecentHotel[] = [];
const listeners = new Set<() => void>();

// useSyncExternalStore so kết quả getSnapshot bằng ===: phải trả về CÙNG một mảng khi dữ liệu không đổi,
// nếu mỗi lần JSON.parse ra mảng mới thì React tưởng dữ liệu luôn đổi và render lặp vô hạn.
let cachedRaw: string | null = null;
let cachedList: RecentHotel[] = EMPTY;

function isRecentHotel(value: unknown): value is RecentHotel {
  const h = value as RecentHotel;
  return typeof h?.id === "string" && typeof h.name === "string" && typeof h.viewedAt === "string";
}

export function getRecentlyViewed(): RecentHotel[] {
  const raw = localStorage.getItem(KEY);
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    cachedList = Array.isArray(parsed) ? parsed.filter(isRecentHotel).slice(0, MAX) : EMPTY;
  } catch {
    cachedList = EMPTY; // dữ liệu bị sửa hỏng thì coi như chưa xem gì
  }
  return cachedList;
}

// Lúc prerender không có localStorage: coi như danh sách rỗng
export const getServerRecentlyViewed = () => EMPTY;

export function addRecentlyViewed(hotel: Omit<RecentHotel, "viewedAt">) {
  const rest = getRecentlyViewed().filter((h) => h.id !== hotel.id); // xem lại thì đưa lên đầu, không trùng
  const next = [{ ...hotel, viewedAt: new Date().toISOString() }, ...rest].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return; // localStorage đầy hoặc bị chặn (chế độ riêng tư): bỏ qua, tính năng phụ
  }
  listeners.forEach((notify) => notify());
}

export function clearRecentlyViewed() {
  localStorage.removeItem(KEY);
  listeners.forEach((notify) => notify());
}

export function subscribeRecentlyViewed(notify: () => void) {
  listeners.add(notify);
  // Tab khác xem khách sạn thì tab này cũng cập nhật
  const onStorage = (e: StorageEvent) => e.key === KEY && notify();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}
