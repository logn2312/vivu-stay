import type { ApiResponse, Role } from "@/types/app";
import { findUserByToken } from "./auth";
import type { UserRow } from "./db";
import { fail } from "./response";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface MockRequest {
  params: Record<string, string>; // phần :id trong đường dẫn
  query: Record<string, string>; // phần ?page=1
  body: unknown;
  user: UserRow | null; // người đang đăng nhập, null nếu chưa
  token: string | null; // token gửi kèm, dùng khi đăng xuất
}

export interface Route {
  method: Method;
  path: string; // ví dụ "/users/:id"
  auth?: Role; // "USER": cần đăng nhập; "ADMIN": cần quyền quản trị
  handler: (req: MockRequest) => ApiResponse<unknown> | Promise<ApiResponse<unknown>>;
}

export interface IncomingRequest {
  method: string;
  path: string;
  query: Record<string, string>;
  body: unknown;
  token: string | null;
}

// So từng đoạn: "/users/:id" khớp "/users/u-1" và cho ra { id: "u-1" }
function matchPath(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split("/").filter(Boolean);
  const b = path.split("/").filter(Boolean);
  if (a.length !== b.length) return null;

  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export function createRouter(routes: Route[]) {
  return async function handle(req: IncomingRequest): Promise<ApiResponse<unknown>> {
    let route: Route | undefined;
    let params: Record<string, string> = {};
    for (const r of routes) {
      const matched = r.method === req.method ? matchPath(r.path, req.path) : null;
      if (matched) {
        route = r;
        params = matched;
        break;
      }
    }
    if (!route) return fail(404, "Không tìm thấy");

    const user = findUserByToken(req.token);
    if (route.auth) {
      if (!user) return fail(401, "Vui lòng đăng nhập để tiếp tục");
      if (user.status === "LOCKED") return fail(403, "Tài khoản của bạn đã bị khoá");
      if (route.auth === "ADMIN" && user.role !== "ADMIN") return fail(403, "Bạn không có quyền thực hiện thao tác này");
    }

    try {
      return await route.handler({ params, query: req.query, body: req.body, user, token: req.token });
    } catch {
      return fail(500, "Máy chủ giả lập gặp lỗi");
    }
  };
}
