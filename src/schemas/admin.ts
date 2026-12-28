import { z } from "zod";
import { emailSchema, fullNameSchema, passwordSchema, phoneSchema } from "./auth";

// Luật theo mục 7.12 báo cáo; form trong trang quản trị và Mock API dùng chung

const roleSchema = z.enum(["USER", "ADMIN"], "Vui lòng chọn vai trò");
const statusSchema = z.enum(["ACTIVE", "LOCKED"], "Trạng thái không hợp lệ");

// ===== Người dùng =====

// POST /users: admin tạo tài khoản, đặt sẵn mật khẩu cho người đó
export const userCreateSchema = z.object({
  fullName: fullNameSchema,
  email: emailSchema,
  phone: phoneSchema,
  password: passwordSchema,
  role: roleSchema,
});

// PUT /users/:id: không đổi email (dùng để đăng nhập) và mật khẩu (người dùng tự đổi)
export const userUpdateSchema = z.object({ fullName: fullNameSchema, phone: phoneSchema, role: roleSchema });

// Modal thêm và sửa dùng chung một bộ ô. Khi sửa, email chỉ để xem, mật khẩu ẩn đi: không kiểm tra hai ô đó
export const userEditFormSchema = userUpdateSchema.extend({ email: z.string(), password: z.string() });

// PATCH /users/:id/status
export const userStatusSchema = z.object({ status: statusSchema });

// GET /users?page=&pageSize=&keyword=&role=&status= : tham số URL là chuỗi, sai thì dùng mặc định
export const USERS_PAGE_SIZE = 8;
export const usersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(50).catch(USERS_PAGE_SIZE),
  keyword: z.string().trim().max(100).catch(""),
  role: roleSchema.optional().catch(undefined),
  status: statusSchema.optional().catch(undefined),
});

export type UserFormInput = z.input<typeof userCreateSchema>;
export type UserCreateValues = z.output<typeof userCreateSchema>;
export type UserUpdateValues = z.output<typeof userUpdateSchema>;
export type UsersQuery = z.input<typeof usersQuerySchema>;

// ===== Điểm đến nổi bật =====

// Ảnh đã nén trên trình duyệt (800×640, WEBP) khoảng 40–120 KB; chặn ở 400 KB để localStorage không bị đầy.
// Ảnh cũ trong seed là URL ảnh khách sạn của LiteAPI, nên vẫn nhận URL https
export const DESTINATION_IMAGE_MAX_LENGTH = 400_000;

export const destinationSchema = z.object({
  cityName: z.string().trim().min(1, "Vui lòng chọn thành phố từ danh sách"),
  displayName: z.string().trim().min(2, "Tên hiển thị cần ít nhất 2 ký tự").max(50, "Tên hiển thị tối đa 50 ký tự"),
  countryCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "Mã quốc gia gồm 2 chữ cái, ví dụ VN"),
  image: z
    .string()
    .max(DESTINATION_IMAGE_MAX_LENGTH, "Ảnh quá lớn")
    .refine(
      (v) => v === "" || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || /^https:\/\/\S+$/.test(v),
      "Ảnh không hợp lệ",
    ),
  description: z.string().trim().max(200, "Mô tả tối đa 200 ký tự"),
});

// PUT /destinations/:id: sửa nội dung, hoặc chỉ gửi { order } để chuyển vị trí
export const destinationUpdateSchema = destinationSchema.partial().extend({
  order: z.int("Thứ tự không hợp lệ").min(1, "Thứ tự không hợp lệ").optional(),
});

export type DestinationInput = z.input<typeof destinationSchema>;
export type DestinationValues = z.output<typeof destinationSchema>;
export type DestinationUpdate = z.input<typeof destinationUpdateSchema>;
