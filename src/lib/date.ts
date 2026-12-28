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

// "02:00 PM" → "14:00" (giờ nhận/trả phòng của LiteAPI). Sai định dạng thì trả nguyên văn
export function to24h(time: string) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!m) return time.trim();
  let hour = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") hour += 12;
  return `${String(hour).padStart(2, "0")}:${m[2]}`;
}

// Hạn huỷ của LiteAPI: "2027-01-11 10:00:00" theo giờ GMT, không có ký hiệu múi giờ.
// Việt Nam là GMT+7 quanh năm (không đổi giờ mùa hè) nên cộng 7 tiếng là đủ, không cần plugin timezone.
const VN_OFFSET_HOURS = 7;

// Nhận cả "2027-01-11 10:00:00" (cancelTime: GMT không ghi múi giờ) lẫn "2026-12-28T07:53:02Z" (cancelledAt)
export function gmtToVietnam(cancelTime: string) {
  const text = cancelTime.replace(" ", "T");
  const parsed = dayjs(/(Z|[+-]\d\d:\d\d)$/.test(text) ? text : text + "Z"); // không ghi múi giờ thì thêm "Z" để hiểu là GMT
  if (!parsed.isValid()) return null;
  // Đọc lại theo giờ GMT rồi cộng 7: kết quả không phụ thuộc múi giờ của máy đang mở trang
  const utc = new Date(parsed.valueOf() + VN_OFFSET_HOURS * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    time: `${pad(utc.getUTCHours())}:${pad(utc.getUTCMinutes())}`,
    date: `${pad(utc.getUTCDate())}/${pad(utc.getUTCMonth() + 1)}/${utc.getUTCFullYear()}`,
    iso: parsed.toISOString(), // để so sánh thời điểm
  };
}

// "2026-12-17T00:00:00Z" → "Tháng 12/2026"
export function formatMonthYear(iso: string) {
  const d = dayjs(iso);
  return d.isValid() ? `Tháng ${d.format("M/YYYY")}` : "";
}

// "2027-01-20" → "T4, 20/01/2027" (dayjs: 0 là Chủ nhật)
const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

export function formatDateWithWeekday(date: string) {
  const d = dayjs(date);
  return d.isValid() ? `${WEEKDAYS[d.day()]}, ${d.format("DD/MM/YYYY")}` : date;
}
