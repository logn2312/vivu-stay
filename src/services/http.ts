import axios, { isAxiosError, type InternalAxiosRequestConfig } from "axios";
import type { AppError } from "@/types/app";
import { mockAdapter } from "./mock/adapter";
import { getToken } from "./token";

const MAX_RETRY = 3;

const LITE_MESSAGES: Record<number, string> = {
  400: "Thông tin tìm kiếm chưa hợp lệ",
  401: "Không có quyền truy cập dữ liệu khách sạn",
  404: "Không tìm thấy dữ liệu",
  429: "Hệ thống đang bận, vui lòng thử lại sau ít phút",
};

type RetryConfig = InternalAxiosRequestConfig & { retryCount?: number };

export function isAppError(value: unknown): value is AppError {
  return typeof value === "object" && value !== null && "status" in value && "message" in value && !isAxiosError(value);
}

export function toAppError(error: unknown): AppError {
  if (isAppError(error)) return error;
  if (!isAxiosError(error)) return { status: 0, message: "Đã có lỗi xảy ra" };

  if (!error.response) {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return { status: 0, message: "Đang tải lâu hơn bình thường, vui lòng thử lại" };
    }
    if (error.code === "ERR_CANCELED") return { status: 0, message: "Đã huỷ yêu cầu" };
    return { status: 0, message: "Không kết nối được máy chủ" };
  }

  const { status, data } = error.response;
  // Mock API trả message tiếng Việt thì dùng luôn; LiteAPI trả tiếng Anh nên đổi theo mã lỗi
  const mockMessage = typeof data?.statusCode === "number" ? data.message : undefined;
  const message =
    mockMessage ?? LITE_MESSAGES[status] ?? (status >= 500 ? "Máy chủ đang gặp sự cố" : "Đã có lỗi xảy ra");
  // LiteAPI: { error: { code: 4005, message } }. Giữ mã để màn hình xử lý riêng từng trường hợp
  const code = typeof data?.error?.code === "number" ? data.error.code : undefined;
  return code === undefined ? { status, message } : { status, message, code };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// ===== LiteAPI qua proxy /api/lite =====
export const liteHttp = axios.create({
  baseURL: "/api/lite",
  timeout: 25_000,
});

// Sandbox giới hạn 5 request/giây: gặp 429 thì chờ 1s, 2s, 4s rồi thử lại
liteHttp.interceptors.response.use(undefined, async (error) => {
  const config = error.config as RetryConfig | undefined;
  if (isAxiosError(error) && error.response?.status === 429 && config) {
    const count = config.retryCount ?? 0;
    if (count < MAX_RETRY) {
      config.retryCount = count + 1;
      await sleep(1000 * 2 ** count);
      return liteHttp(config);
    }
  }
  return Promise.reject(toAppError(error));
});

// ===== Mock API: adapter xử lý ngay trong trình duyệt, không gửi ra mạng =====
export const appHttp = axios.create({
  baseURL: "/mock-api",
  timeout: 10_000,
  adapter: mockAdapter,
});

appHttp.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

appHttp.interceptors.response.use(undefined, (error) => Promise.reject(toAppError(error)));
