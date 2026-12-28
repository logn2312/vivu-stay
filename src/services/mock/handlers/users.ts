import { normalizeSearch } from "@/lib/text";
import { userCreateSchema, usersQuerySchema, userStatusSchema, userUpdateSchema } from "@/schemas/admin";
import type { Paginated, User } from "@/types/app";
import { hashPassword, toPublicUser } from "../auth";
import { readTable, writeTable, type UserRow } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

// Quản lý người dùng (mục 7.10 báo cáo), chỉ ADMIN. Router đã chặn USER bằng 403 trước khi vào đây.
// Admin không tự khoá, tự xoá, tự hạ vai trò của mình: luôn còn ít nhất một quản trị viên.
const SELF_MESSAGE = "Bạn không thể thao tác này trên tài khoản của chính mình";

function findUser(id: string) {
  const users = readTable("users");
  return { users, index: users.findIndex((u) => u.id === id) };
}

// Đăng xuất mọi phiên của một tài khoản (bị khoá, bị xoá)
function endSessions(userId: string) {
  writeTable("sessions", readTable("sessions").filter((s) => s.userId !== userId));
}

export const userRoutes: Route[] = [
  {
    method: "GET",
    path: "/users",
    auth: "ADMIN",
    handler: ({ query }) => {
      const { page, pageSize, keyword, role, status } = usersQuerySchema.parse(query);
      const q = normalizeSearch(keyword);
      const matched = readTable("users")
        .filter((u) => !q || normalizeSearch(`${u.fullName} ${u.email}`).includes(q)) // gõ không dấu vẫn tìm được
        .filter((u) => !role || u.role === role)
        .filter((u) => !status || u.status === status)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // mới tạo lên đầu

      const start = (page - 1) * pageSize;
      const content: Paginated<User> = {
        items: matched.slice(start, start + pageSize).map(toPublicUser),
        page,
        pageSize,
        total: matched.length,
      };
      return ok(content);
    },
  },
  {
    method: "POST",
    path: "/users",
    auth: "ADMIN",
    handler: async ({ body }) => {
      const parsed = userCreateSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { password, ...fields } = parsed.data;

      const users = readTable("users");
      if (users.some((u) => u.email.toLowerCase() === fields.email)) return fail(409, "Email này đã được đăng ký");

      const user: UserRow = {
        id: `u-${crypto.randomUUID()}`,
        ...fields,
        nationality: "VN",
        avatar: "",
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        passwordHash: await hashPassword(password),
      };
      writeTable("users", [...users, user]);
      return ok(toPublicUser(user), "Đã thêm người dùng", 201);
    },
  },
  {
    method: "PUT",
    path: "/users/:id",
    auth: "ADMIN",
    handler: ({ user, params, body }) => {
      const parsed = userUpdateSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { users, index } = findUser(params.id);
      if (index === -1) return fail(404, "Không tìm thấy người dùng");
      if (params.id === user!.id && parsed.data.role !== "ADMIN") return fail(400, SELF_MESSAGE);

      users[index] = { ...users[index], ...parsed.data };
      writeTable("users", users);
      return ok(toPublicUser(users[index]), "Đã lưu thông tin người dùng");
    },
  },
  {
    method: "PATCH",
    path: "/users/:id/status",
    auth: "ADMIN",
    handler: ({ user, params, body }) => {
      const parsed = userStatusSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      if (params.id === user!.id) return fail(400, SELF_MESSAGE);
      const { users, index } = findUser(params.id);
      if (index === -1) return fail(404, "Không tìm thấy người dùng");

      users[index] = { ...users[index], status: parsed.data.status };
      writeTable("users", users);
      // Khoá thì đăng xuất ngay: lần gọi API sau của người đó nhận 401 (router còn chặn tài khoản khoá bằng 403)
      if (parsed.data.status === "LOCKED") endSessions(params.id);
      const name = users[index].fullName;
      return ok(toPublicUser(users[index]), parsed.data.status === "LOCKED" ? `Đã khoá tài khoản ${name}` : `Đã mở khoá tài khoản ${name}`);
    },
  },
  {
    method: "DELETE",
    path: "/users/:id",
    auth: "ADMIN",
    handler: ({ user, params }) => {
      if (params.id === user!.id) return fail(400, SELF_MESSAGE);
      const { users, index } = findUser(params.id);
      if (index === -1) return fail(404, "Không tìm thấy người dùng");

      writeTable("users", users.filter((u) => u.id !== params.id));
      endSessions(params.id);
      // Xoá dữ liệu chỉ có nghĩa với tài khoản này. Liên kết đơn đặt phòng giữ lại: đơn vẫn có thật ở LiteAPI,
      // trang quản trị đơn (thẻ sau) vẫn cần thấy
      writeTable("reviews", readTable("reviews").filter((r) => r.userId !== params.id));
      writeTable("wishlists", readTable("wishlists").filter((w) => w.userId !== params.id));
      return ok(null, `Đã xoá tài khoản ${users[index].fullName}`);
    },
  },
];
