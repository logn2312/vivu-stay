import { hotelIdSchema, wishlistBodySchema } from "@/schemas/wishlist";
import type { WishlistItem } from "@/types/app";
import { readTable, writeTable } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

const MAX_ITEMS = 200; // giữ localStorage gọn

// Danh sách yêu thích của chính người đang đăng nhập: luôn lọc theo user.id lấy từ token,
// không nhận userId từ giao diện (nếu nhận thì ai cũng sửa được danh sách của người khác)
export const wishlistRoutes: Route[] = [
  {
    method: "GET",
    path: "/wishlist",
    auth: "USER",
    handler: ({ user }) => {
      const mine = readTable("wishlists").filter((w) => w.userId === user!.id);
      return ok(mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt))); // mới lưu lên đầu
    },
  },
  {
    method: "POST",
    path: "/wishlist",
    auth: "USER",
    handler: ({ user, body }) => {
      const parsed = wishlistBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { hotelId } = parsed.data;

      const rows = readTable("wishlists");
      const existing = rows.find((w) => w.userId === user!.id && w.hotelId === hotelId);
      // Bấm hai lần (hai tab cùng mở) không tạo bản trùng: trả lại bản đã có
      if (existing) return ok(existing, "Khách sạn đã có trong danh sách yêu thích");
      if (rows.filter((w) => w.userId === user!.id).length >= MAX_ITEMS) {
        return fail(400, `Danh sách yêu thích tối đa ${MAX_ITEMS} khách sạn`);
      }

      const item: WishlistItem = { userId: user!.id, hotelId, createdAt: new Date().toISOString() };
      writeTable("wishlists", [...rows, item]);
      return ok(item, "Đã lưu vào yêu thích", 201);
    },
  },
  {
    method: "DELETE",
    path: "/wishlist/:hotelId",
    auth: "USER",
    handler: ({ user, params }) => {
      const parsed = hotelIdSchema.safeParse(params.hotelId);
      if (!parsed.success) return invalid(parsed.error);
      const rows = readTable("wishlists");
      const next = rows.filter((w) => !(w.userId === user!.id && w.hotelId === parsed.data));
      if (next.length === rows.length) return fail(404, "Khách sạn không có trong danh sách yêu thích");
      writeTable("wishlists", next);
      return ok(null, "Đã bỏ khỏi yêu thích");
    },
  },
];
