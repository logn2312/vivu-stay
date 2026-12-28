import type { BookingLink, Destination, Review, User, WishlistItem } from "@/types/app";
import seed from "./seed.json";

export interface UserRow extends User {
  passwordHash: string;
}

export interface SessionRow {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface Tables {
  users: UserRow[];
  sessions: SessionRow[];
  bookingLinks: BookingLink[];
  reviews: Review[];
  wishlists: WishlistItem[];
  destinations: Destination[];
}

type TableName = keyof Tables;

const PREFIX = "vivu.db.";
const VERSION_KEY = `${PREFIX}version`;
// Tăng số này khi thêm dòng vào seed.json. Bản 2: thêm 12 người dùng mẫu cho trang quản trị
const SEED_VERSION = "2";

// Bảng có id riêng: khi nâng phiên bản seed thì chỉ thêm dòng mẫu còn thiếu
const UPGRADABLE: ("users" | "destinations")[] = ["users", "destinations"];

export function resetDb() {
  const data = seed as Tables;
  for (const name of Object.keys(data) as TableName[]) {
    localStorage.setItem(PREFIX + name, JSON.stringify(data[name]));
  }
  localStorage.setItem(VERSION_KEY, SEED_VERSION);
}

function readRaw<T extends TableName>(name: T): Tables[T] {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + name) ?? "[]");
  } catch {
    return [] as unknown as Tables[T]; // dữ liệu bị sửa hỏng thì coi như bảng rỗng
  }
}

// Seed mới hơn dữ liệu trong trình duyệt: thêm dòng mẫu mới, giữ nguyên mọi thứ người dùng đã tạo
// (đơn đặt phòng, đánh giá, yêu thích). Nạp lại từ đầu thì mất liên kết với các đơn LiteAPI đã đặt.
function upgradeDb() {
  const data = seed as Tables;
  for (const name of UPGRADABLE) {
    const rows = readRaw(name);
    const ids = new Set(rows.map((r) => r.id));
    const missing = data[name].filter((r) => !ids.has(r.id));
    if (missing.length) localStorage.setItem(PREFIX + name, JSON.stringify([...rows, ...missing]));
  }
  localStorage.setItem(VERSION_KEY, SEED_VERSION);
}

export function readTable<T extends TableName>(name: T): Tables[T] {
  const version = localStorage.getItem(VERSION_KEY);
  if (version === null) resetDb(); // lần đầu mở trang
  else if (version !== SEED_VERSION) upgradeDb(); // seed mới hơn: chỉ thêm dòng mẫu còn thiếu
  return readRaw(name);
}

export function writeTable<T extends TableName>(name: T, rows: Tables[T]) {
  localStorage.setItem(PREFIX + name, JSON.stringify(rows));
}
