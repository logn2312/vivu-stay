import { loginSchema, registerBodySchema } from "@/schemas/auth";
import { createSession, hashPassword, toPublicUser } from "../auth";
import { readTable, writeTable, type UserRow } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

export const authRoutes: Route[] = [
  {
    method: "POST",
    path: "/auth/register",
    handler: async ({ body }) => {
      const parsed = registerBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { fullName, email, phone, password } = parsed.data;

      const users = readTable("users");
      if (users.some((u) => u.email.toLowerCase() === email)) return fail(409, "Email này đã được đăng ký");

      const user: UserRow = {
        id: `u-${crypto.randomUUID()}`,
        fullName,
        email,
        phone,
        nationality: "VN",
        avatar: "",
        role: "USER",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        passwordHash: await hashPassword(password),
      };
      writeTable("users", [...users, user]);

      // Đăng ký xong thì đăng nhập luôn, người dùng không phải gõ lại
      return ok({ accessToken: createSession(user.id), user: toPublicUser(user) }, "Đăng ký thành công", 201);
    },
  },
  {
    method: "POST",
    path: "/auth/login",
    handler: async ({ body }) => {
      const parsed = loginSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { email, password } = parsed.data;

      const user = readTable("users").find((u) => u.email.toLowerCase() === email);
      // Cùng một câu cho "sai email" và "sai mật khẩu": không cho biết email nào đã có tài khoản
      if (!user || user.passwordHash !== (await hashPassword(password))) {
        return fail(401, "Email hoặc mật khẩu không đúng");
      }
      if (user.status === "LOCKED") return fail(403, "Tài khoản của bạn đã bị khoá");

      return ok({ accessToken: createSession(user.id), user: toPublicUser(user) }, "Đăng nhập thành công");
    },
  },
  {
    // Không yêu cầu đăng nhập: phiên đã hết hạn thì đăng xuất vẫn coi như thành công
    method: "POST",
    path: "/auth/logout",
    handler: ({ token }) => {
      writeTable("sessions", readTable("sessions").filter((s) => s.token !== token));
      return ok(null, "Đã đăng xuất");
    },
  },
  {
    method: "GET",
    path: "/auth/me",
    auth: "USER",
    handler: ({ user }) => (user ? ok(toPublicUser(user)) : fail(401, "Vui lòng đăng nhập để tiếp tục")),
  },
];
