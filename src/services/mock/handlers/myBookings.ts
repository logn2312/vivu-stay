import { bookingIdSchema, bookingLinkBodySchema } from "@/schemas/booking";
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
  {
    // Gọi sau khi LiteAPI huỷ đơn thành công. Mock API không gọi được LiteAPI nên ghi lại ở đây:
    // đơn đã huỷ thì không được đánh giá (mục 7.11), đánh giá đã viết cho đơn này cũng bị gỡ (khách không ở)
    method: "PATCH",
    path: "/my-bookings/:bookingId/cancelled",
    auth: "USER",
    handler: ({ user, params }) => {
      const parsed = bookingIdSchema.safeParse(params.bookingId);
      if (!parsed.success) return invalid(parsed.error);
      const rows = readTable("bookingLinks");
      const link = rows.find((b) => b.bookingId === parsed.data && b.userId === user!.id);
      if (!link) return fail(404, "Không tìm thấy đơn đặt phòng");
      link.cancelledAt ??= new Date().toISOString(); // gọi lại lần hai giữ thời điểm cũ
      writeTable("bookingLinks", rows);
      const reviews = readTable("reviews");
      const kept = reviews.filter((r) => !(r.bookingId === link.bookingId && r.userId === user!.id));
      if (kept.length !== reviews.length) writeTable("reviews", kept);
      return ok(link, "Đã ghi nhận huỷ đơn");
    },
  },
];
