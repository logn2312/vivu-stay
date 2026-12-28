import { hotelIdSchema } from "@/schemas/wishlist";
import type { PublicReview } from "@/types/app";
import { readTable } from "../db";
import { invalid, ok } from "../response";
import type { Route } from "../router";

// Viết, sửa, xoá đánh giá (USER) và ẩn/hiện (ADMIN) làm ở thẻ "Khu vực của tôi" và "Admin (2)"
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
];
