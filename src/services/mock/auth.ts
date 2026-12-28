import type { User } from "@/types/app";
import { readTable, writeTable, type UserRow } from "./db";

// Băm bằng Web Crypto có sẵn trong trình duyệt, kết quả là chuỗi hex 64 ký tự
export async function hashPassword(password: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Bỏ passwordHash trước khi trả ra giao diện
export function toPublicUser(row: UserRow): User {
  const user: Partial<UserRow> = { ...row };
  delete user.passwordHash;
  return user as User;
}

export function findUserByToken(token: string | null): UserRow | null {
  if (!token) return null;
  const now = new Date().toISOString();
  const sessions = readTable("sessions");
  const alive = sessions.filter((s) => s.expiresAt > now);
  if (alive.length !== sessions.length) writeTable("sessions", alive); // dọn phiên hết hạn

  const session = alive.find((s) => s.token === token);
  if (!session) return null;
  return readTable("users").find((u) => u.id === session.userId) ?? null;
}

const SESSION_DAYS = 7;

// Tạo phiên mới, trả về token để giao diện gửi kèm ở header Authorization
export function createSession(userId: string) {
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  writeTable("sessions", [...readTable("sessions"), { token, userId, expiresAt }]);
  return token;
}
