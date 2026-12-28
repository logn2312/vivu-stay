import { z } from "zod";
import { isValidISODate, MAX_NIGHTS, nightsBetween, todayISO } from "@/lib/date";

// Luật tìm kiếm theo mục 7.12 báo cáo

export const MAX_ROOMS = 5;
export const MAX_ADULTS = 6;
export const MAX_CHILDREN = 4;
export const MAX_CHILD_AGE = 17;

const isoDate = z.string().refine(isValidISODate, "Ngày không hợp lệ");

const roomSchema = z.object({
  adults: z.number().int().min(1, "Mỗi phòng cần ít nhất 1 người lớn").max(MAX_ADULTS, `Tối đa ${MAX_ADULTS} người lớn mỗi phòng`),
  children: z
    .array(
      // Trẻ em chưa chọn tuổi có giá trị null, Zod báo câu này
      z.number("Chọn tuổi cho từng trẻ em").int().min(0).max(MAX_CHILD_AGE, `Trẻ em từ 0 đến ${MAX_CHILD_AGE} tuổi`),
    )
    .max(MAX_CHILDREN, `Tối đa ${MAX_CHILDREN} trẻ em mỗi phòng`),
});

const datePair = z.object({ checkin: isoDate, checkout: isoDate });

export const searchSchema = z
  .object({
    city: z.string().min(1, "Vui lòng chọn điểm đến từ danh sách gợi ý"),
    checkin: isoDate.refine((d) => d >= todayISO(), "Ngày nhận phòng phải từ hôm nay trở đi"),
    checkout: isoDate,
    rooms: z.array(roomSchema).min(1, "Cần ít nhất 1 phòng").max(MAX_ROOMS, `Tối đa ${MAX_ROOMS} phòng`),
  })
  .superRefine((d, ctx) => {
    const nights = nightsBetween(d.checkin, d.checkout);
    if (nights < 1) ctx.addIssue({ code: "custom", path: ["checkout"], message: "Ngày trả phòng phải sau ngày nhận phòng" });
    else if (nights > MAX_NIGHTS) ctx.addIssue({ code: "custom", path: ["checkout"], message: `Tối đa ${MAX_NIGHTS} đêm cho một lần đặt` });
  }, {
    // Chỉ so hai ngày khi cả hai đều đúng định dạng, kể cả lúc chưa chọn điểm đến
    when: (payload) => datePair.safeParse(payload.value).success,
  });

export type SearchCriteria = z.infer<typeof searchSchema>;
export type RoomOccupancy = SearchCriteria["rooms"][number];

// Bản nháp trên form: điểm đến có thể chưa chọn, tuổi trẻ em có thể chưa chọn (null)
export interface RoomDraft {
  adults: number;
  children: (number | null)[];
}
export interface SearchDraft {
  city: string;
  checkin: string;
  checkout: string;
  rooms: RoomDraft[];
}
