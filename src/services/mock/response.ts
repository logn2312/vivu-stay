import type { ApiResponse } from "@/types/app";

export function ok<T>(content: T, message = "Thành công", statusCode = 200): ApiResponse<T> {
  return { statusCode, message, content };
}

export function fail(statusCode: number, message: string): ApiResponse<null> {
  return { statusCode, message, content: null };
}
