import dayjs from "dayjs";

// Ngày dạng "YYYY-MM-DD" là chuẩn LiteAPI dùng và là giá trị của <input type="date">
export const ISO_DATE = "YYYY-MM-DD";
export const MAX_NIGHTS = 30;

// Gọi trong hàm xử lý sự kiện, effect hoặc component chỉ chạy trên trình duyệt,
// không gọi lúc prerender (Next 16 không cho "hôm nay" lọt vào HTML dựng sẵn)
export function todayISO() {
  return dayjs().format(ISO_DATE);
}

export function addDays(date: string, days: number) {
  return dayjs(date).add(days, "day").format(ISO_DATE);
}

export function nightsBetween(checkin: string, checkout: string) {
  return dayjs(checkout).diff(dayjs(checkin), "day");
}

export function isValidISODate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value).format(ISO_DATE) === value;
}

// "2027-01-20" → "20/01/2027"
export function formatDate(date: string) {
  return dayjs(date).format("DD/MM/YYYY");
}
