"use client";

import { useEffect, useState } from "react";

// Đang tải quá `after` ms thì trả true, để hiện "Đang tải lâu hơn bình thường" (mục 9.2 báo cáo).
// key: mỗi lần tìm mới có key khác, thông báo "chậm" của lần trước không dính sang lần sau.
export function useSlowLoading(loading: boolean, key: string, after = 8000) {
  const [slowKey, setSlowKey] = useState<string | null>(null);
  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setSlowKey(key), after);
    return () => clearTimeout(timer);
  }, [loading, key, after]);
  return loading && slowKey === key;
}
