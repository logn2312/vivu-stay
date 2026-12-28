import dayjs from "dayjs";
import { z } from "zod";
import { isValidISODate } from "@/lib/date";
import { NATIONALITY_CODES } from "@/lib/countries";
import { fullNameSchema, passwordSchema, phoneSchema } from "./auth";

// Luật theo mục 7.12 báo cáo; form và Mock API dùng chung

// Ngày sinh không bắt buộc ("" = chưa nhập). Không ở tương lai, không quá 120 năm
const birthdaySchema = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidISODate(v), "Ngày sinh chưa đúng")
  .refine((v) => v === "" || !dayjs(v).isAfter(dayjs(), "day"), "Ngày sinh không được ở tương lai")
  .refine((v) => v === "" || dayjs(v).isAfter(dayjs().subtract(120, "year")), "Ngày sinh chưa đúng");

// PUT /me. Email không có ở đây: email dùng để đăng nhập, không đổi được
export const profileSchema = z.object({
  fullName: fullNameSchema,
  phone: phoneSchema,
  birthday: birthdaySchema,
  nationality: z.enum(NATIONALITY_CODES, "Vui lòng chọn quốc tịch"),
});

// PUT /me/password
export const WRONG_CURRENT_PASSWORD = "Mật khẩu hiện tại không đúng"; // Mock API trả câu này, form gắn lỗi vào ô mật khẩu hiện tại
export const changePasswordBodySchema = z
  .object({
    currentPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: passwordSchema,
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    path: ["newPassword"],
    message: "Mật khẩu mới phải khác mật khẩu hiện tại",
  });

// Form = dữ liệu gửi lên + ô xác nhận
const passwordPair = z.object({ newPassword: z.string().min(1), confirmPassword: z.string().min(1) });
export const changePasswordSchema = changePasswordBodySchema
  .safeExtend({ confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu mới") })
  .refine((d) => d.newPassword === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận chưa khớp",
    when: (payload) => passwordPair.safeParse(payload.value).success, // như form đăng ký: so ngay khi hai ô có giá trị
  });

// POST /me/avatar: ảnh đã nén thành data URL trên trình duyệt; chuỗi rỗng = xoá ảnh.
// Ảnh 256×256 nén còn khoảng 15–40 KB; chặn ở 300 KB để localStorage không bị đầy
export const AVATAR_MAX_LENGTH = 300_000;
export const avatarBodySchema = z.object({
  avatar: z
    .string()
    .max(AVATAR_MAX_LENGTH, "Ảnh quá lớn")
    .refine((v) => v === "" || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v), "Ảnh không hợp lệ"),
});

// Ảnh tải lên từ máy (ảnh đại diện, ảnh điểm đến), kiểm tra trước khi nén (mục 7.12 báo cáo)
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

export type ProfileInput = z.input<typeof profileSchema>;
export type ProfileValues = z.output<typeof profileSchema>;
export type ChangePasswordBody = z.infer<typeof changePasswordBodySchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
