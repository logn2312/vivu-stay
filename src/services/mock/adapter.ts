import { AxiosError, CanceledError, type AxiosAdapter, type AxiosResponse } from "axios";
import { routes } from "./handlers";
import { fail } from "./response";
import { createRouter } from "./router";

const handle = createRouter(routes);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Thay cho việc gửi request ra mạng: Axios đưa config cho hàm này, hàm trả response giả
export const mockAdapter: AxiosAdapter = async (config) => {
  await sleep(300 + Math.random() * 300); // giả lập độ trễ mạng 300–600 ms
  if (config.signal?.aborted) throw new CanceledError(undefined, config);

  const url = new URL(config.url ?? "/", "http://mock");
  const query = { ...Object.fromEntries(url.searchParams), ...config.params };
  const body = typeof config.data === "string" && config.data ? JSON.parse(config.data) : config.data;
  const token = String(config.headers.Authorization ?? "").replace(/^Bearer /, "") || null;

  const result =
    typeof window === "undefined"
      ? fail(500, "Mock API chỉ chạy trên trình duyệt")
      : await handle({ method: (config.method ?? "get").toUpperCase(), path: url.pathname, query, body, token });

  const response: AxiosResponse = {
    data: result,
    status: result.statusCode,
    statusText: result.message,
    headers: {},
    config,
  };
  if (result.statusCode >= 400) {
    const code = result.statusCode >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST;
    throw new AxiosError(result.message, code, config, null, response);
  }
  return response;
};
