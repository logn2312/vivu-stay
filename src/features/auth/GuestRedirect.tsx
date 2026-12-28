"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { safeRedirect } from "@/lib/redirect";

// Trang /login và /register chỉ dành cho khách. Khi đã đăng nhập (vừa đăng nhập xong,
// hoặc mở lại trang lúc phiên còn hạn) thì chuyển về ?next=, không có thì về trang mặc định.
// Đây là nơi duy nhất điều hướng sau đăng nhập, nên form không cần tự chuyển trang.
export default function GuestRedirect() {
  const { user, status } = useAuth();
  const next = useSearchParams().get("next");
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated" || !user) return;
    router.replace(safeRedirect(next, user.role === "ADMIN" ? "/admin" : "/"));
  }, [status, user, next, router]);

  return null;
}
