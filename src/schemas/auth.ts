import { z } from "zod";

// Luật theo mục 7.12 báo cáo. Form và Mock API dùng chung một schema,
// nên dữ liệu sai bị chặn ở cả hai phía với cùng một thông báo.

// Dùng chung cho đăng ký, hồ sơ, form đặt phòng
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Vui lòng nhập email")
  .pipe(z.email("Email chưa đúng định dạng"));

export const phoneSchema = z
  .string()
  .overwrite((v) => v.replace(/[\s.]/g, "")) // cho phép gõ "0901 234 567"
  .min(1, "Vui lòng nhập số điện thoại")
  .regex(/^(0|\+84)\d{9}$/, "Số điện thoại gồm 0 hoặc +84 và 9 chữ số");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

// Dùng chung cho đăng ký và hồ sơ
export const fullNameSchema = z
  .string()
  .trim()
  .overwrite((v) => v.replace(/\s+/g, " ")) // gộp nhiều khoảng trắng liền nhau
  .min(2, "Họ tên cần ít nhất 2 ký tự")
  .max(50, "Họ tên tối đa 50 ký tự")
  .regex(/^[\p{L} ]+$/u, "Họ tên chỉ gồm chữ cái và khoảng trắng");

// Dùng chung cho đăng ký và đổi mật khẩu
export const passwordSchema = z
  .string()
  .min(1, "Vui lòng nhập mật khẩu")
  .min(8, "Mật khẩu cần ít nhất 8 ký tự")
  .max(32, "Mật khẩu tối đa 32 ký tự")
  .regex(/[a-z]/, "Mật khẩu cần có chữ thường")
  .regex(/[A-Z]/, "Mật khẩu cần có chữ hoa")
  .regex(/\d/, "Mật khẩu cần có số");

// Dữ liệu gửi lên POST /auth/register (không có ô xác nhận mật khẩu)
export const registerBodySchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
});

// Form đăng ký = dữ liệu gửi lên + ô xác nhận mật khẩu
const passwordPair = z.object({ password: z.string(), confirmPassword: z.string() });

export const registerSchema = registerBodySchema
  .extend({ confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu") })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận chưa khớp",
    // Mặc định Zod bỏ qua refine khi ô khác còn lỗi (ví dụ chưa nhập số điện thoại).
    // Chỉ cần hai ô mật khẩu có giá trị là so sánh luôn.
    when: (payload) => passwordPair.safeParse(payload.value).success,
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterBody = z.infer<typeof registerBodySchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
