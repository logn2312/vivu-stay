"use client";

import { useSyncExternalStore } from "react";
import { getRecentlyViewed, getServerRecentlyViewed, subscribeRecentlyViewed } from "@/lib/recentlyViewed";

// Đọc localStorage như một state: đổi ở đâu (kể cả tab khác) thì component tự render lại
export function useRecentlyViewed() {
  return useSyncExternalStore(subscribeRecentlyViewed, getRecentlyViewed, getServerRecentlyViewed);
}
