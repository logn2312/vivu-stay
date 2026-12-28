import { reviewBodySchema, reviewSchema } from "@/schemas/review";
import { hotelIdSchema } from "@/schemas/wishlist";
import type { PublicReview, Review } from "@/types/app";
import { readTable, writeTable } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

// Đánh giá của khách Vivu Stay (mục 7.11 báo cáo). Ẩn/hiện của admin làm ở thẻ "Admin (2)"
export const reviewRoutes: Route[] = [
  {
    method: "GET",
    path: "/reviews",
    handler: ({ query }) => {
      const parsed = hotelIdSchema.safeParse(query.hotelId);
      if (!parsed.success) return invalid(parsed.error);

      const users = new Map(readTable("users").map((u) => [u.id, u]));
      const reviews: PublicReview[] = readTable("reviews")
        .filter((r) => r.hotelId === parsed.data && !r.hidden) // admin ẩn thì không hiện (mục 7.11)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => {
          const author = users.get(r.userId);
          return {
            id: r.id,
            hotelId: r.hotelId,
            score: r.score,
            headline: r.headline,
            pros: r.pros,
            cons: r.cons,
            createdAt: r.createdAt,
            // Chỉ gửi tên, ảnh, quốc tịch: không lộ email hay userId của người viết
            author: { fullName: author?.fullName ?? "Khách Vivu Stay", avatar: author?.avatar ?? "", nationality: author?.nationality ?? "" },
          };
        });
      return ok(reviews);
    },
  },
  {
    // Đánh giá của chính mình, kể cả đánh giá đang bị admin ẩn (để biết vì sao không thấy ở trang khách sạn)
    method: "GET",
    path: "/my-reviews",
    auth: "USER",
    handler: ({ user }) => {
      const mine = readTable("reviews").filter((r) => r.userId === user!.id);
      return ok(mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    },
  },
  {
    method: "POST",
    path: "/reviews",
    auth: "USER",
    handler: ({ user, body }) => {
      const parsed = reviewBodySchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const { bookingId, ...fields } = parsed.data;

      // Chỉ người đã đặt mới được đánh giá: đơn phải nằm trong danh sách đơn của chính tài khoản này
      const link = readTable("bookingLinks").find((b) => b.bookingId === bookingId && b.userId === user!.id);
      if (!link) return fail(403, "Bạn chỉ đánh giá được khách sạn mình đã đặt phòng");
      if (link.cancelledAt) return fail(403, "Đơn đã huỷ nên không đánh giá được");

      const reviews = readTable("reviews");
      if (reviews.some((r) => r.bookingId === bookingId)) return fail(409, "Bạn đã đánh giá đơn này"); // mỗi đơn một lần

      const review: Review = {
        id: `r-${crypto.randomUUID()}`,
        userId: user!.id,
        hotelId: link.hotelId, // lấy từ đơn, không nhận từ giao diện: không đánh giá được khách sạn khác
        bookingId,
        ...fields,
        hidden: false,
        createdAt: new Date().toISOString(),
      };
      writeTable("reviews", [...reviews, review]);
      return ok(review, "Cảm ơn bạn đã đánh giá", 201);
    },
  },
  {
    method: "PUT",
    path: "/reviews/:id",
    auth: "USER",
    handler: ({ user, params, body }) => {
      const parsed = reviewSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const reviews = readTable("reviews");
      const review = reviews.find((r) => r.id === params.id && r.userId === user!.id); // chỉ chủ đánh giá
      if (!review) return fail(404, "Không tìm thấy đánh giá");
      Object.assign(review, parsed.data, { updatedAt: new Date().toISOString() }); // giữ nguyên hidden: sửa không tự hiện lại
      writeTable("reviews", reviews);
      return ok(review, "Đã cập nhật đánh giá");
    },
  },
  {
    method: "DELETE",
    path: "/reviews/:id",
    auth: "USER",
    handler: ({ user, params }) => {
      const reviews = readTable("reviews");
      const review = reviews.find((r) => r.id === params.id);
      // Chủ đánh giá hoặc admin. Của người khác thì báo không tìm thấy, như đơn đặt phòng
      if (!review || (review.userId !== user!.id && user!.role !== "ADMIN")) return fail(404, "Không tìm thấy đánh giá");
      writeTable("reviews", reviews.filter((r) => r.id !== review.id));
      return ok(null, "Đã xoá đánh giá");
    },
  },
];
