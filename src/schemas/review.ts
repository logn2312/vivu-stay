import { z } from "zod";
import { bookingIdSchema } from "./booking";

// Đánh giá của khách Vivu Stay (mục 7.11, 7.12 báo cáo)
const reviewFields = {
  score: z.number("Vui lòng chọn điểm").int().min(1, "Điểm từ 1 đến 10").max(10, "Điểm từ 1 đến 10"),
  headline: z.string().trim().min(5, "Tiêu đề cần ít nhất 5 ký tự").max(100, "Tiêu đề tối đa 100 ký tự"),
  pros: z.string().trim().max(500, "Tối đa 500 ký tự"),
  cons: z.string().trim().max(500, "Tối đa 500 ký tự"),
};

// Hai ô có thể trống một, nhưng không được trống cả hai
const atLeastOne = {
  path: ["pros"],
  message: "Hãy viết điều bạn hài lòng hoặc chưa hài lòng",
};
const hasText = (d: { pros: string; cons: string }) => d.pros.length > 0 || d.cons.length > 0;

export const reviewSchema = z.object(reviewFields).refine(hasText, atLeastOne);

// POST /reviews: thêm mã đơn. Mã khách sạn Mock API tự lấy từ đơn, không nhận từ giao diện
export const reviewBodySchema = z.object({ bookingId: bookingIdSchema, ...reviewFields }).refine(hasText, atLeastOne);

export type ReviewInput = z.input<typeof reviewSchema>;
export type ReviewValues = z.output<typeof reviewSchema>;
export type ReviewBody = z.infer<typeof reviewBodySchema>;
