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
const SEED_VERSION = "1"; // tăng số này khi sửa seed.json để trình duyệt nạp lại dữ liệu mẫu

export function resetDb() {
  const data = seed as Tables;
  for (const name of Object.keys(data) as TableName[]) {
    localStorage.setItem(PREFIX + name, JSON.stringify(data[name]));
  }
  localStorage.setItem(VERSION_KEY, SEED_VERSION);
}

export function readTable<T extends TableName>(name: T): Tables[T] {
  if (localStorage.getItem(VERSION_KEY) !== SEED_VERSION) resetDb();
  try {
    return JSON.parse(localStorage.getItem(PREFIX + name) ?? "[]");
  } catch {
    return [] as unknown as Tables[T]; // dữ liệu bị sửa hỏng thì coi như bảng rỗng
  }
}

export function writeTable<T extends TableName>(name: T, rows: Tables[T]) {
  localStorage.setItem(PREFIX + name, JSON.stringify(rows));
}
