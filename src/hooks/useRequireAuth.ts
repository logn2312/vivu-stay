"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import type { Role } from "@/types/app";
import { useAuth } from "./useAuth";

// Dùng ở đầu màn hình cần đăng nhập: const { ready, user } = useRequireAuth();
// Chưa đăng nhập → /login?next=<trang hiện tại>, đăng nhập xong quay lại đúng trang.
// Cần ADMIN mà chỉ là USER → về trang chủ kèm thông báo.
export function useRequireAuth(role: Role = "USER") {
  const { user, status } = useAuth();
  const router = useRouter();
  const allowed = status === "authenticated" && (role === "USER" || user?.role === "ADMIN");

  useEffect(() => {
    if (status === "guest") {
      // id cố định: React StrictMode chạy effect hai lần cũng chỉ hiện một toast
      toast.info("Vui lòng đăng nhập để tiếp tục", { id: "require-auth" });
      const back = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(back)}`);
    } else if (status === "loggedOut") {
      router.replace("/");
    } else if (status === "authenticated" && !allowed) {
      toast.error("Bạn không có quyền vào trang quản trị", { id: "require-admin" });
      router.replace("/");
    }
  }, [status, allowed, router]);

  return { user, ready: allowed };
}
