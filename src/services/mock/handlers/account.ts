import { avatarBodySchema, changePasswordBodySchema, profileSchema, WRONG_CURRENT_PASSWORD } from "@/schemas/account";
import { hashPassword, toPublicUser } from "../auth";
import { readTable, writeTable, type UserRow } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

// Tài khoản của chính mình (mục 7.8 báo cáo). Luôn sửa người lấy từ token, không nhận id từ giao diện
function updateUser(id: string, change: Partial<UserRow>) {
  const users = readTable("users");
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...change };
  writeTable("users", users);
  return users[index];
}

export const accountRoutes: Route[] = [
  {
    method: "PUT",
    path: "/me",
    auth: "USER",
    handler: ({ user, body }) => {
      const parsed = profileSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const updated = updateUser(user!.id, parsed.data); // chỉ các trường của schema: không sửa được email, vai trò, trạng thái
      return updated ? ok(toPublicUser(updated), "Đã lưu hồ sơ") : fail(404, "Không tìm thấy tài khoản");
    },
  },
  {
    method: "PUT",
    path: "/me/password",
    auth: "USER",
    handler: async ({ user, body, token }) => {
      const parsed = changePasswordBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      if ((await hashPassword(parsed.data.currentPassword)) !== user!.passwordHash) {
        return fail(400, WRONG_CURRENT_PASSWORD);
      }
      updateUser(user!.id, { passwordHash: await hashPassword(parsed.data.newPassword) });
      // Đăng xuất mọi phiên khác của tài khoản này, giữ phiên đang dùng
      writeTable("sessions", readTable("sessions").filter((s) => s.userId !== user!.id || s.token === token));
      return ok(null, "Đã đổi mật khẩu");
    },
  },
  {
    method: "POST",
    path: "/me/avatar",
    auth: "USER",
    handler: ({ user, body }) => {
      const parsed = avatarBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const updated = updateUser(user!.id, { avatar: parsed.data.avatar });
      if (!updated) return fail(404, "Không tìm thấy tài khoản");
      return ok(toPublicUser(updated), parsed.data.avatar ? "Đã cập nhật ảnh đại diện" : "Đã xoá ảnh đại diện");
    },
  },
];
