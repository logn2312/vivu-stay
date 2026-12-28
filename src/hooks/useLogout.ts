"use client";

import { toast } from "sonner";
import { appApi, useLogoutMutation } from "@/services/appApi";
import { clearToken } from "@/services/token";
import { loggedOut } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";

export function useLogout() {
  const dispatch = useAppDispatch();
  const [logout, { isLoading }] = useLogoutMutation();

  async function handleLogout() {
    await logout(); // RTK Query không ném lỗi ở đây; có lỗi thì giao diện vẫn đăng xuất
    clearToken();
    dispatch(loggedOut());
    dispatch(appApi.util.resetApiState()); // xoá dữ liệu riêng của tài khoản cũ trong cache
    toast.success("Đã đăng xuất");
  }

  return { logout: handleLogout, isLoggingOut: isLoading };
}
