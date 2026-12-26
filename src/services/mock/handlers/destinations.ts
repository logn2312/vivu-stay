import { readTable } from "../db";
import { ok } from "../response";
import type { Route } from "../router";

// Thêm/sửa/xoá (ADMIN) làm ở thẻ "Admin: Điểm đến nổi bật"
export const destinationRoutes: Route[] = [
  {
    method: "GET",
    path: "/destinations",
    handler: () => ok([...readTable("destinations")].sort((a, b) => a.order - b.order)),
  },
];
