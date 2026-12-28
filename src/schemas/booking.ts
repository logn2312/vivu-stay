import { z } from "zod";
import { isValidISODate } from "@/lib/date";
import { hotelIdSchema } from "./wishlist";

// Mã đơn LiteAPI, ví dụ "vXFMIVnIq", "ZVj57Pwg_"
export const bookingIdSchema = z
  .string("Thiếu mã đặt phòng")
  .trim()
  .regex(/^[\w-]{4,40}$/, "Mã đặt phòng không hợp lệ");

const isoDate = z.string().refine(isValidISODate, "Ngày phải có dạng YYYY-MM-DD");

// POST /my-bookings: lưu liên kết đơn ↔ tài khoản sau khi LiteAPI đặt phòng thành công
export const bookingLinkBodySchema = z.object({
  bookingId: bookingIdSchema,
  hotelId: hotelIdSchema,
  hotelName: z.string().trim().min(1, "Thiếu tên khách sạn").max(200),
  checkin: isoDate,
  checkout: isoDate,
  occupancies: z
    .array(
      z.object({
        adults: z.number().int().min(1).max(6),
        childrenAges: z.array(z.number().int().min(0).max(17)).max(4),
      }),
    )
    .min(1, "Đơn cần ít nhất một phòng")
    .max(5, "Tối đa 5 phòng"),
});

export type BookingLinkBody = z.infer<typeof bookingLinkBodySchema>;
