"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useWishlistIds } from "@/hooks/useWishlist";
import { useAddToWishlistMutation, useRemoveFromWishlistMutation } from "@/services/appApi";
import type { AppError } from "@/types/app";
import styles from "./WishlistButton.module.scss";

interface WishlistButtonProps {
  hotelId: string;
  hotelName: string;
  className?: string;
}

// Nút tim: trên thẻ khách sạn và trang chi tiết. Chưa đăng nhập thì đưa sang /login rồi quay lại đúng trang.
export default function WishlistButton({ hotelId, hotelName, className = "" }: WishlistButtonProps) {
  const router = useRouter();
  const { ids, status } = useWishlistIds();
  const [add, addState] = useAddToWishlistMutation();
  const [remove, removeState] = useRemoveFromWishlistMutation();
  const [pop, setPop] = useState(false);
  // Khoá ngay khi bấm bằng ref: state isLoading chỉ đổi ở lần render sau,
  // hai cú bấm sát nhau vẫn kịp đọc giá trị cũ và gửi hai request chen nhau
  const pending = useRef(false);

  const saved = ids.has(hotelId);
  // Đang gửi thì khoá nút: bấm hai lần thật nhanh sẽ gửi "thêm" rồi "bỏ" chen nhau
  const busy = addState.isLoading || removeState.isLoading;

  async function handleClick() {
    if (status === "checking" || busy || pending.current) return;
    if (status !== "authenticated") {
      toast.info("Đăng nhập để lưu khách sạn yêu thích", { id: "wishlist-login" });
      router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }

    if (!saved) setPop(true); // hiệu ứng nảy khi thêm (mục 12.4 báo cáo)
    pending.current = true;
    try {
      if (saved) {
        await remove(hotelId).unwrap();
        toast.success("Đã bỏ khỏi Yêu thích", {
          id: `wishlist-${hotelId}`,
          action: { label: "Hoàn tác", onClick: () => add(hotelId) },
        });
      } else {
        await add(hotelId).unwrap();
        toast.success("Đã lưu vào Yêu thích", {
          id: `wishlist-${hotelId}`,
          action: { label: "Xem", onClick: () => router.push("/wishlist") },
        });
      }
    } catch (error) {
      toast.error((error as AppError).message);
    } finally {
      pending.current = false;
    }
  }

  return (
    <button
      type="button"
      className={`${styles.button} ${saved ? styles.saved : ""} ${className}`}
      aria-pressed={saved}
      aria-label={saved ? `Bỏ ${hotelName} khỏi Yêu thích` : `Lưu ${hotelName} vào Yêu thích`}
      title={saved ? "Bỏ khỏi Yêu thích" : "Lưu vào Yêu thích"}
      aria-busy={busy || undefined}
      onClick={handleClick}
    >
      <i
        className={`bi ${saved ? "bi-heart-fill" : "bi-heart"} ${pop ? styles.pop : ""}`}
        aria-hidden="true"
        onAnimationEnd={() => setPop(false)}
      />
    </button>
  );
}
