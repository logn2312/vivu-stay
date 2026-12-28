import { destinationSchema, destinationUpdateSchema } from "@/schemas/admin";
import type { Destination } from "@/types/app";
import { readTable, writeTable } from "../db";
import { fail, invalid, ok } from "../response";
import type { Route } from "../router";

const byOrder = (a: Destination, b: Destination) => a.order - b.order;

// Đánh số lại 1, 2, 3… theo thứ tự hiện tại: thêm, xoá, chuyển chỗ xong không bị lủng số
function renumber(list: Destination[]) {
  return list.map((d, i) => ({ ...d, order: i + 1 }));
}

// Mỗi thành phố chỉ một lần (so cả mã quốc gia, không phân biệt hoa thường)
function isDuplicate(list: Destination[], cityName: string, countryCode: string, exceptId?: string) {
  const key = `${countryCode}|${cityName}`.toLowerCase();
  return list.some((d) => d.id !== exceptId && `${d.countryCode}|${d.cityName}`.toLowerCase() === key);
}

export const destinationRoutes: Route[] = [
  { method: "GET", path: "/destinations", handler: () => ok([...readTable("destinations")].sort(byOrder)) },
  {
    method: "POST",
    path: "/destinations",
    auth: "ADMIN",
    handler: ({ body }) => {
      const parsed = destinationSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const list = [...readTable("destinations")].sort(byOrder);
      if (isDuplicate(list, parsed.data.cityName, parsed.data.countryCode)) return fail(409, "Thành phố này đã có trong điểm đến nổi bật");

      const destination: Destination = { id: `d-${crypto.randomUUID()}`, ...parsed.data, order: list.length + 1 }; // thêm vào cuối
      writeTable("destinations", [...list, destination]);
      return ok(destination, `Đã thêm ${destination.displayName}`, 201);
    },
  },
  {
    method: "PUT",
    path: "/destinations/:id",
    auth: "ADMIN",
    handler: ({ params, body }) => {
      const parsed = destinationUpdateSchema.safeParse(body);
      if (!parsed.success) return invalid(parsed.error);
      const list = [...readTable("destinations")].sort(byOrder);
      const index = list.findIndex((d) => d.id === params.id);
      if (index === -1) return fail(404, "Không tìm thấy điểm đến");

      const { order, ...fields } = parsed.data;
      const updated = { ...list[index], ...fields };
      if (isDuplicate(list, updated.cityName, updated.countryCode, updated.id))
        return fail(409, "Thành phố này đã có trong điểm đến nổi bật");

      // Chuyển vị trí: rút ra rồi chèn vào chỗ mới, các điểm đến khác dồn theo
      list.splice(index, 1);
      const target = order === undefined ? index : Math.min(order, list.length + 1) - 1;
      list.splice(target, 0, updated);
      const saved = renumber(list);
      writeTable("destinations", saved);
      return ok(
        saved.find((d) => d.id === updated.id)!,
        order === undefined ? `Đã lưu ${updated.displayName}` : "Đã đổi thứ tự",
      );
    },
  },
  {
    method: "DELETE",
    path: "/destinations/:id",
    auth: "ADMIN",
    handler: ({ params }) => {
      const list = [...readTable("destinations")].sort(byOrder);
      const destination = list.find((d) => d.id === params.id);
      if (!destination) return fail(404, "Không tìm thấy điểm đến");
      writeTable("destinations", renumber(list.filter((d) => d.id !== params.id)));
      return ok(null, `Đã xoá ${destination.displayName}`);
    },
  },
];
