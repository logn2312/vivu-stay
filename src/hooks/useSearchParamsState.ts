"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type Patch = Record<string, string | null>; // null hoặc "" = xoá tham số

interface UpdateOptions {
  history?: "push" | "replace"; // push: bấm Quay lại về được trạng thái trước
  keepPage?: boolean; // mặc định đổi bộ lọc thì về trang 1
}

// Đọc và sửa tham số URL như một state. Component phải nằm trong <Suspense> (useSearchParams).
// Đổi bộ lọc dùng replace để nút Quay lại không phải lùi qua từng ô tích; đổi trang, đổi chế độ xem dùng push.
export function useSearchParamsState() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const update = useCallback(
    (patch: Patch, { history = "replace", keepPage = false }: UpdateOptions = {}) => {
      // Đọc URL ngay lúc gọi, không dùng params của lần render trước: bấm hai ô lọc thật nhanh
      // (trước khi URL kịp cập nhật) thì lần sau vẫn giữ được thay đổi của lần trước
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      if (!keepPage && !("page" in patch)) next.delete("page");
      const url = `${pathname}?${next.toString()}`;
      if (history === "push") router.push(url);
      else router.replace(url, { scroll: false });
    },
    [pathname, router],
  );

  return [params, update] as const;
}
