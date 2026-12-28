"use client";

import { useEffect } from "react";
import { appApi } from "@/services/appApi";
import { getToken } from "@/services/token";
import { noSession } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";

// Chạy một lần khi mở trang: có token thì hỏi /auth/me để khôi phục phiên, không có thì là khách.
// Phải chạy trong useEffect vì server không đọc được localStorage.
export default function AuthBootstrap() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!getToken()) {
      dispatch(noSession());
      return;
    }
    const request = dispatch(appApi.endpoints.getMe.initiate());
    return () => request.unsubscribe();
  }, [dispatch]);

  return null;
}
