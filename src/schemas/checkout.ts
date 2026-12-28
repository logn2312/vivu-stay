import { z } from "zod";
import { emailSchema, phoneSchema } from "./auth";

// Form đặt phòng, luật theo mục 7.12 báo cáo.
// Họ tên gửi sang khách sạn nên viết hoa, gộp khoảng trắng; khuyến nghị không dấu như trên giấy tờ
// (không bắt buộc: tên có dấu vẫn hợp lệ).
export function nameField(emptyMessage: string) {
  return z
    .string()
    .trim()
    .overwrite((v) => v.replace(/\s+/g, " ").toUpperCase())
    .min(1, emptyMessage)
    .max(50, "Tối đa 50 ký tự")
    .regex(/^\p{L}[\p{L} '-]*$/u, "Chỉ gồm chữ cái, khoảng trắng, dấu nháy và gạch nối");
}

const holderSchema = z.object({
  lastName: nameField("Vui lòng nhập họ"),
  firstName: nameField("Vui lòng nhập tên đệm và tên"),
  email: emailSchema,
  phone: phoneSchema,
});

// Khách của từng phòng. Phòng 1 có ô "Tôi là khách lưu trú": tích thì lấy tên người đặt, không cần nhập.
// discriminatedUnion: Zod chọn nhánh theo giá trị sameAsHolder, chỉ kiểm tra họ tên ở nhánh false
const guestSchema = z.discriminatedUnion("sameAsHolder", [
  z.object({ sameAsHolder: z.literal(true), lastName: z.string(), firstName: z.string() }),
  z.object({
    sameAsHolder: z.literal(false),
    lastName: nameField("Vui lòng nhập họ của khách"),
    firstName: nameField("Vui lòng nhập tên đệm và tên của khách"),
  }),
]);

export const checkoutSchema = z.object({
  holder: holderSchema,
  guests: z.array(guestSchema).min(1),
  remarks: z.string().trim().max(500, "Yêu cầu đặc biệt tối đa 500 ký tự"),
  // boolean + refine (không dùng z.literal(true)) để form bắt đầu được với ô chưa tích
  agree: z.boolean().refine((v) => v, "Vui lòng đồng ý với điều khoản đặt phòng và chính sách huỷ"),
});

export type CheckoutInput = z.input<typeof checkoutSchema>; // giá trị trong form (agree có thể là false)
export type CheckoutValues = z.output<typeof checkoutSchema>; // sau khi kiểm tra: đã viết hoa, đã gộp khoảng trắng
