"use client";

import { use } from "react";
import { browser } from "react-dom";
import { useRequireAuth } from "@/hooks/useRequireAuth";

// Mọi phần của trang quản trị cần biết ai đang đăng nhập (phiên nằm trong localStorage) gọi hook này:
// prerender dừng ở Suspense gần nhất, trình duyệt kiểm tra quyền. USER bị đưa về trang chủ kèm thông báo,
// khách chưa đăng nhập sang /login rồi quay lại. Mock API cũng chặn: USER gọi endpoint admin nhận 403.
// Gọi ở từng trang thay vì ở layout để khung (logo, menu) vẫn prerender được và Next kiểm tra được từng trang
export function useAdminAccess() {
  use(browser("Trang quản trị cần phiên đăng nhập trong localStorage"));
  return useRequireAuth("ADMIN");
}
