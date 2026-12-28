import { bookingLinkBodySchema } from "@/schemas/booking";
import type { BookingLink } from "@/types/app";
import { readTable, writeTable } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

// Đơn đặt phòng nằm ở LiteAPI; Mock API chỉ nhớ đơn nào của tài khoản nào (LiteAPI không biết tài khoản Vivu Stay).
// Như yêu thích: userId luôn lấy từ token, không nhận từ giao diện
export const myBookingRoutes: Route[] = [
  {
    method: "GET",
    path: "/my-bookings",
    auth: "USER",
    handler: ({ user }) => {
      const mine = readTable("bookingLinks").filter((b) => b.userId === user!.id);
      return ok(mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt))); // mới đặt lên đầu
    },
  },
  {
    method: "POST",
    path: "/my-bookings",
    auth: "USER",
    handler: ({ user, body }) => {
      const parsed = bookingLinkBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);

      const rows = readTable("bookingLinks");
      const existing = rows.find((b) => b.bookingId === parsed.data.bookingId);
      if (existing) {
        // Gửi lại (thử lại sau lỗi mạng) thì trả bản đã có; đơn của người khác thì không cho nhận
        return existing.userId === user!.id ? ok(existing, "Đơn đã được lưu") : fail(409, "Đơn đặt phòng này thuộc tài khoản khác");
      }

      const link: BookingLink = { ...parsed.data, userId: user!.id, createdAt: new Date().toISOString() };
      writeTable("bookingLinks", [...rows, link]);
      return ok(link, "Đã lưu đơn đặt phòng", 201);
    },
  },
];
