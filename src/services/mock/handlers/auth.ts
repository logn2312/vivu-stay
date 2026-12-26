import { toPublicUser } from "../auth";
import { fail, ok } from "../response";
import type { Route } from "../router";

// register, login, logout làm ở thẻ "Đăng nhập / Đăng ký"
export const authRoutes: Route[] = [
  {
    method: "GET",
    path: "/auth/me",
    auth: "USER",
    handler: ({ user }) => (user ? ok(toPublicUser(user)) : fail(401, "Vui lòng đăng nhập để tiếp tục")),
  },
];
