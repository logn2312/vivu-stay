import { z } from "zod";

// Mã khách sạn LiteAPI có dạng "lp" + chữ số thập lục phân, ví dụ "lpe00f4", "lp65727d0e"
export const hotelIdSchema = z
  .string("Thiếu mã khách sạn")
  .trim()
  .regex(/^lp[0-9a-z]{1,20}$/i, "Mã khách sạn không hợp lệ");

export const wishlistBodySchema = z.object({ hotelId: hotelIdSchema });
export type WishlistBody = z.infer<typeof wishlistBodySchema>;
