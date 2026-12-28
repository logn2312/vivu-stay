"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { buildBookRequest, checkoutDefaults, describeCheckout, occupanciesOf, prebookChanges } from "@/lib/checkout";
import { formatPrice } from "@/lib/format";
import { checkoutSchema, type CheckoutInput, type CheckoutValues } from "@/schemas/checkout";
import { useSaveMyBookingMutation } from "@/services/appApi";
import { useBookMutation, useLazyFindBookingByReferenceQuery } from "@/services/liteApi";
import { bookingConfirmed, checkoutStarted, selectClientReference, selectSelectedOffer } from "@/store/checkoutSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AppError, User } from "@/types/app";
import type { Booking, HotelDetail, Prebook } from "@/types/lite";
import CheckoutSteps from "./CheckoutSteps";
import CheckoutSummary from "./CheckoutSummary";
import GuestForm from "./GuestForm";
import PriceChangeDialog from "./PriceChangeDialog";
import ReviewStep from "./ReviewStep";
import styles from "./Checkout.module.scss";

export type CheckoutStep = "info" | "review";

interface CheckoutFlowProps {
  hotel: HotelDetail;
  prebook: Prebook;
  user: User | null;
  step: CheckoutStep;
  hotelHref: string; // quay lại trang khách sạn, giữ nguyên ngày và số khách
  onStepChange: (step: CheckoutStep, history: "push" | "replace") => void;
  onRefreshPrebook: () => void;
  refreshing: boolean;
}

const FORM_ID = "form-dat-phong";

// Bước 2 (nhập thông tin) và bước 3 (xác nhận) dùng chung một form react-hook-form: chuyển bước không mất dữ liệu đã nhập
export default function CheckoutFlow({ hotel, prebook, user, step, hotelHref, onStepChange, onRefreshPrebook, refreshing }: CheckoutFlowProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const data = useMemo(() => describeCheckout(hotel, prebook), [hotel, prebook]);

  const form = useForm<CheckoutInput, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: checkoutDefaults(user, data.rates.length),
    mode: "onTouched", // báo lỗi khi rời ô, sau đó báo ngay khi sửa
  });
  // Dữ liệu đã qua kiểm tra ở bước 2, dùng cho bước 3. null: chưa qua bước 2 (ví dụ tải lại trang ở bước 3)
  const [values, setValues] = useState<CheckoutValues | null>(null);

  // ===== Mã chống đặt trùng: một mã cho mỗi lần giữ giá =====
  useEffect(() => {
    dispatch(checkoutStarted(prebook.prebookId));
  }, [dispatch, prebook.prebookId]);
  const clientReference = useAppSelector(selectClientReference(prebook.prebookId));

  // ===== Giá hoặc điều kiện đổi so với lúc chọn =====
  const selected = useAppSelector(selectSelectedOffer);
  const selectedPrice = selected?.offerId === prebook.offerId ? selected.price : undefined;
  const changes = prebookChanges(prebook, selectedPrice);
  const [acceptedPrebook, setAcceptedPrebook] = useState<string | null>(null);
  const showChangeDialog = changes.any && acceptedPrebook !== prebook.prebookId;

  // ===== Chuyển bước: URL có ?step=review nên nút Quay lại của trình duyệt cũng về bước 2 =====
  useEffect(() => {
    if (step === "review" && !values) onStepChange("info", "replace");
  }, [step, values, onStepChange]);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Đổi bước: lên đầu trang và đưa focus về tiêu đề để trình đọc màn hình đọc bước mới
    window.scrollTo({ top: 0 });
    headingRef.current?.focus();
  }, [step]);

  const goToReview = form.handleSubmit((valid) => {
    setValues(valid);
    onStepChange("review", "push");
  });

  // ===== Đặt phòng =====
  const [book, bookState] = useBookMutation();
  const [findBooking] = useLazyFindBookingByReferenceQuery();
  const [saveLink] = useSaveMyBookingMutation();
  const pending = useRef(false); // khoá ngay lập tức; isLoading chỉ đổi ở lần render sau
  const [finishing, setFinishing] = useState(false);
  // Lỗi gắn với lần giữ giá: giữ giá lại (prebookId mới) thì lỗi cũ tự ẩn
  const [failure, setFailure] = useState<{ prebookId: string; error: AppError } | null>(null);
  const bookError = failure?.prebookId === prebook.prebookId ? failure.error : null;
  const busy = bookState.isLoading || finishing;

  async function confirmBooking() {
    if (!values || !clientReference || pending.current) return;
    pending.current = true;
    setFailure(null);
    try {
      let booking: Booking;
      try {
        booking = await book(buildBookRequest(values, prebook, clientReference)).unwrap();
      } catch (error) {
        // 4005: đã có đơn với mã này, tức lần trước thành công nhưng phản hồi không về tới (mất mạng): tra lại đơn đó
        if ((error as AppError).code !== 4005) throw error;
        const found = await findBooking(clientReference).unwrap();
        if (!found) throw error;
        booking = found;
      }
      setFinishing(true);
      try {
        await saveLink({
          bookingId: booking.bookingId,
          hotelId: prebook.hotelId,
          hotelName: booking.hotel?.name ?? hotel.name,
          checkin: prebook.checkin,
          checkout: prebook.checkout,
          occupancies: occupanciesOf(prebook),
        }).unwrap();
      } catch {
        toast.warning("Đặt phòng thành công nhưng chưa lưu được vào Chuyến đi. Hãy ghi lại mã đặt phòng.", { duration: 10_000 });
      }
      dispatch(bookingConfirmed({ prebookId: prebook.prebookId, bookingId: booking.bookingId }));
      // replace: bấm Quay lại từ trang đơn không về bước xác nhận
      router.replace(`/trips/${encodeURIComponent(booking.bookingId)}`);
    } catch (error) {
      setFailure({ prebookId: prebook.prebookId, error: error as AppError });
      pending.current = false;
      setFinishing(false);
    }
  }

  const reviewing = step === "review" && values !== null;
  const priceNote = changes.priceChanged && selectedPrice !== undefined ? `Giá đã cập nhật so với lúc chọn (${formatPrice(selectedPrice)})` : undefined;

  return (
    <div className="container py-4 py-lg-5">
      <CheckoutSteps current={reviewing ? 2 : 1} />

      <div className={styles.layout}>
        <CheckoutSummary hotel={hotel} prebook={prebook} data={data} priceNote={priceNote} />

        <div className={styles.main}>
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            {reviewing ? "Kiểm tra và xác nhận" : "Nhập thông tin đặt phòng"}
          </h1>
          <p className={styles.lead}>{reviewing ? "Vui lòng xem lại thông tin trước khi đặt phòng." : "Kiểm tra kỹ họ tên theo giấy tờ tuỳ thân."}</p>

          {reviewing ? (
            <>
              <ReviewStep hotel={hotel} prebook={prebook} data={data} values={values} onEdit={() => router.back()} />
              {bookError && <BookErrorAlert error={bookError} onRetry={confirmBooking} onRefresh={onRefreshPrebook} refreshing={refreshing} />}
              <p className="visually-hidden" aria-live="polite">
                {busy ? "Đang đặt phòng, thường mất vài giây" : ""}
              </p>
              <div className={styles.actions}>
                <button type="button" className="btn btn-outline-dark btn-lg" onClick={() => router.back()} disabled={busy}>
                  <i className="bi bi-chevron-left me-1" aria-hidden="true" />
                  Quay lại
                </button>
                <ConfirmButton busy={busy} disabled={refreshing || !clientReference} onClick={confirmBooking} />
              </div>
            </>
          ) : (
            <form id={FORM_ID} noValidate onSubmit={goToReview} className={styles.form}>
              <GuestForm form={form} data={data} />
              <div className={styles.actions}>
                <Link href={hotelHref} className="btn btn-outline-dark btn-lg">
                  <i className="bi bi-chevron-left me-1" aria-hidden="true" />
                  Quay lại
                </Link>
                <button type="submit" className="btn btn-dark btn-lg">
                  Tiếp tục: Xác nhận
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Mobile: tổng tiền + nút chính luôn ở đáy màn hình (wireframe iPhone) */}
      <div className={styles.mobileBar}>
        <div>
          <small>Tổng cộng · {data.nights} đêm</small>
          <strong>{formatPrice(data.price.total)}</strong>
        </div>
        {reviewing ? (
          <ConfirmButton busy={busy} disabled={refreshing || !clientReference} onClick={confirmBooking} compact />
        ) : (
          <button type="submit" form={FORM_ID} className="btn btn-dark">
            Tiếp tục
          </button>
        )}
      </div>

      <PriceChangeDialog
        show={showChangeDialog}
        oldPrice={selectedPrice}
        newPrice={prebook.price}
        percent={prebook.priceDifferencePercent}
        priceChanged={changes.priceChanged}
        policyChanged={changes.policyChanged}
        boardChanged={changes.boardChanged}
        onAccept={() => setAcceptedPrebook(prebook.prebookId)}
        onChooseAnother={() => router.push(hotelHref)}
      />
    </div>
  );
}

function ConfirmButton({ busy, disabled, onClick, compact }: { busy: boolean; disabled: boolean; onClick: () => void; compact?: boolean }) {
  return (
    <button type="button" className={`btn btn-dark ${compact ? "" : "btn-lg"}`} onClick={onClick} disabled={busy || disabled} aria-busy={busy || undefined}>
      {busy && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
      {busy ? "Đang đặt phòng…" : compact ? "Đặt phòng" : "Xác nhận đặt phòng"}
    </button>
  );
}

interface BookErrorAlertProps {
  error: AppError;
  onRetry: () => void;
  onRefresh: () => void;
  refreshing: boolean;
}

// Mỗi loại lỗi một cách gỡ: mất mạng thì thử lại (cùng mã nên không đặt trùng); giá hết hạn thì giữ giá lại
function BookErrorAlert({ error, onRetry, onRefresh, refreshing }: BookErrorAlertProps) {
  const noResponse = error.status === 0;
  const expired = error.status === 400 || error.status === 404 || error.status === 409;
  const message = noResponse
    ? "Không nhận được phản hồi từ hệ thống đặt phòng. Đơn có thể đã được tạo: bấm Thử lại, hệ thống sẽ không tạo đơn trùng."
    : expired
      ? "Giá giữ chỗ đã hết hạn hoặc phòng không còn. Giữ giá lại để tiếp tục, thông tin bạn nhập vẫn được giữ."
      : `Chưa đặt được phòng: ${error.message}.`;
  return (
    <div className="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
      <i className="bi bi-exclamation-triangle fs-5" aria-hidden="true" />
      <span className="flex-grow-1">{message}</span>
      {expired ? (
        <button type="button" className="btn btn-outline-dark btn-sm" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? "Đang giữ giá…" : "Giữ giá lại"}
        </button>
      ) : (
        <button type="button" className="btn btn-outline-dark btn-sm" onClick={onRetry}>
          Thử lại
        </button>
      )}
    </div>
  );
}
