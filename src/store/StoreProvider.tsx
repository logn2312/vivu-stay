"use client";

import { setupListeners } from "@reduxjs/toolkit/query";
import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./index";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  // useState với hàm khởi tạo: store chỉ được tạo một lần, không tạo lại mỗi lần render
  const [store] = useState(makeStore);

  // Tự tải lại dữ liệu khi người dùng quay lại tab hoặc có mạng trở lại
  useEffect(() => setupListeners(store.dispatch), [store]);

  return <Provider store={store}>{children}</Provider>;
}
