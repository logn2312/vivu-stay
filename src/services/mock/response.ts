import type { ZodError } from "zod";
import type { ApiResponse } from "@/types/app";

export function ok<T>(content: T, message = "Thành công", statusCode = 200): ApiResponse<T> {
  return { statusCode, message, content };
}

export function fail(statusCode: number, message: string): ApiResponse<null> {
  return { statusCode, message, content: null };
}

// Dữ liệu gửi lên sai schema: trả 400 kèm lỗi đầu tiên
export function invalid(error: ZodError): ApiResponse<null> {
  return fail(400, error.issues[0]?.message ?? "Dữ liệu không hợp lệ");
}
