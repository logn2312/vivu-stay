"use client";

import { useMemo } from "react";
import { useGetWishlistQuery } from "@/services/appApi";
import { useAuth } from "./useAuth";

// Danh sách mã khách sạn đã lưu của người đang đăng nhập. Mọi nút tim trên trang dùng chung
// một cache của RTK Query, nên dù có 20 thẻ thì cũng chỉ gọi GET /wishlist một lần.
export function useWishlistIds() {
  const { status } = useAuth();
  const loggedIn = status === "authenticated";
  const query = useGetWishlistQuery(undefined, { skip: !loggedIn }); // khách chưa đăng nhập: không gọi
  const ids = useMemo(() => new Set(loggedIn ? (query.data ?? []).map((w) => w.hotelId) : []), [loggedIn, query.data]);
  return { ids, status, query };
}
