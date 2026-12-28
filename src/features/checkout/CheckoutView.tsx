"use client";

import { skipToken } from "@reduxjs/toolkit/query";
import Link from "next/link";
import { use, useCallback, useEffect, useMemo } from "react";
import { browser } from "react-dom";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Skeleton from "@/components/common/Skeleton";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useSearchParamsState } from "@/hooks/useSearchParamsState";
import { STAY_KEYS } from "@/lib/searchParams";
import { hotelIdSchema } from "@/schemas/wishlist";
import { useGetHotelQuery, usePrebookQuery } from "@/services/liteApi";
import { selectBookedId } from "@/store/checkoutSlice";
import { useAppSelector } from "@/store/hooks";
import type { AppError } from "@/types/app";
import CheckoutFlow, { type CheckoutStep } from "./CheckoutFlow";
import CheckoutSteps from "./CheckoutSteps";
import styles from "./Checkout.module.scss";

// /checkout?hotelId=…&offerId=…&checkin=…: trang khách sạn chuyển sang khi bấm "Đặt ngay".
// Phải đăng nhập (đơn gắn với tài khoản); chưa đăng nhập thì sang /login rồi quay lại đúng URL này
export default function CheckoutView() {
  use(browser("Đặt phòng cần phiên đăng nhập trong localStorage"));
  const { ready, user } = useRequireAuth();
  const [params, update] = useSearchParamsState();

  const hotelId = params.get("hotelId") ?? "";
  const offerId = params.get("offerId") ?? "";
  const validIds = hotelIdSchema.safeParse(hotelId).success && offerId.length > 0;
  const step: CheckoutStep = params.get("step") === "review" ? "review" : "info";

  const hotelHref = useMemo(() => {
    const stay = new URLSearchParams();
    for (const key of STAY_KEYS) {
      const value = params.get(key);
      if (value !== null) stay.set(key, value);
    }
    return `/hotels/${encodeURIComponent(hotelId)}?${stay.toString()}`;
  }, [params, hotelId]);

  // Chỉ giữ giá khi đã đăng nhập: khách chưa đăng nhập sẽ bị chuyển đi, không gọi LiteAPI vô ích.
  // Hai request chạy song song; thông tin khách sạn thường đã có trong cache từ trang trước
  const hotelQuery = useGetHotelQuery(ready && validIds ? hotelId : skipToken);
  const prebookQuery = usePrebookQuery(ready && validIds ? offerId : skipToken);
  const hotel = hotelQuery.currentData;
  const prebook = prebookQuery.currentData;
  const bookedId = useAppSelector(selectBookedId(prebook?.prebookId));

  const changeStep = useCallback(
    (next: CheckoutStep, history: "push" | "replace") => update({ step: next === "review" ? "review" : null }, { history }),
    [update],
  );

  useEffect(() => {
    if (hotel) document.title = `Đặt phòng ${hotel.name} | Vivu Stay`;
  }, [hotel]);

  if (!ready) return <CheckoutSkeleton />;

  if (!validIds) {
    return (
      <Message
        title="Bạn chưa chọn phòng"
        icon="door-closed"
        text="Hãy chọn khách sạn và loại phòng trước khi đặt."
        action={
          <Link href="/" className="btn btn-dark">
            Tìm khách sạn
          </Link>
        }
      />
    );
  }

  const failed = (prebookQuery.isError && !prebook ? prebookQuery : null) ?? (hotelQuery.isError && !hotel ? hotelQuery : null);
  if (failed) {
    const error = failed.error as AppError;
    // 400: offerId sai hoặc đã hết hạn (mã 4002). 409: giá nhà cung cấp đã vượt giá đã khoá (mã 2001, gặp 28/12/2026).
    // Cả hai không thử lại được, phải chọn lại phòng
    if (error.status === 400 || error.status === 404 || error.status === 409) {
      return (
        <Message
          title="Phòng này không còn giữ được giá"
          icon="hourglass-bottom"
          text="Giá có thể đã hết hạn hoặc phòng vừa hết. Chọn lại phòng để xem giá mới nhất."
          action={
            <Link href={hotelHref} className="btn btn-dark">
              Chọn lại phòng
            </Link>
          }
        />
      );
    }
    return (
      <div className="container py-5">
        <ErrorState message={`Chưa giữ được giá phòng: ${error.message}.`} onRetry={failed.refetch} />
      </div>
    );
  }

  if (!hotel || !prebook) return <CheckoutSkeleton />;

  if (bookedId) {
    return (
      <Message
        title="Bạn đã đặt phòng này"
        icon="check-circle"
        text="Lựa chọn này đã được đặt, không đặt lại lần nữa."
        action={
          <Link href={`/trips/${encodeURIComponent(bookedId)}`} className="btn btn-dark">
            Xem đơn đặt phòng
          </Link>
        }
      />
    );
  }

  // Sandbox đặt phòng bằng ACC_CREDIT_CARD (giả lập, không trừ tiền); giá nào không nhận cách này thì không đặt được
  if (!prebook.paymentTypes?.includes("ACC_CREDIT_CARD")) {
    return (
      <Message
        title="Phòng này chưa đặt được trong môi trường thử nghiệm"
        icon="credit-card"
        text="Lựa chọn này không hỗ trợ thanh toán giả lập. Vui lòng chọn phòng khác."
        action={
          <Link href={hotelHref} className="btn btn-dark">
            Chọn phòng khác
          </Link>
        }
      />
    );
  }

  return (
    <CheckoutFlow
      hotel={hotel}
      prebook={prebook}
      user={user}
      step={step}
      hotelHref={hotelHref}
      onStepChange={changeStep}
      onRefreshPrebook={prebookQuery.refetch}
      refreshing={prebookQuery.isFetching}
    />
  );
}

function Message({ title, icon, text, action }: { title: string; icon: string; text: string; action: React.ReactNode }) {
  return (
    <div className="container py-5">
      <EmptyState icon={icon} title={title} action={action}>
        {text}
      </EmptyState>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div className="container py-4 py-lg-5" aria-busy="true">
      <CheckoutSteps current={1} />
      <p className="visually-hidden" role="status">
        Đang giữ giá phòng…
      </p>
      <div className={styles.layout}>
        <div className={styles.summary}>
          <Skeleton height={72} />
          <Skeleton height={16} width="70%" className="mt-3" />
          <Skeleton height={16} width="50%" className="mt-2" />
          <Skeleton height={40} className="mt-4" />
        </div>
        <div className={styles.main}>
          <Skeleton height={36} width="60%" />
          <Skeleton height={18} width="40%" className="mt-2 mb-4" />
          <div className={styles.card}>
            <Skeleton height={24} width="40%" />
            <Skeleton height={44} className="mt-3" />
            <Skeleton height={44} className="mt-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
