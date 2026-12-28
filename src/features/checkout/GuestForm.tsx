"use client";

import { useId } from "react";
import { useWatch, type UseFormReturn } from "react-hook-form";
import FormField from "@/components/common/FormField";
import type { CheckoutSummaryData } from "@/lib/checkout";
import type { CheckoutInput, CheckoutValues } from "@/schemas/checkout";
import styles from "./Checkout.module.scss";

export type CheckoutForm = UseFormReturn<CheckoutInput, unknown, CheckoutValues>;

const REMARKS_MAX = 500;

// Bước 2: người đặt, khách từng phòng, yêu cầu đặc biệt, đồng ý điều khoản (mục 7.4, 7.12 báo cáo)
export default function GuestForm({ form, data }: { form: CheckoutForm; data: CheckoutSummaryData }) {
  const {
    register,
    control,
    formState: { errors },
  } = form;
  const ids = useId();
  // useWatch: chỉ render lại form này khi các ô được theo dõi đổi, không render lại cả trang
  const [holderLast, holderFirst, sameAsHolder, remarks] = useWatch({
    control,
    name: ["holder.lastName", "holder.firstName", "guests.0.sameAsHolder", "remarks"],
  });

  return (
    <>
      <section className={styles.card} aria-labelledby={`${ids}-nguoi-dat`}>
        <h2 id={`${ids}-nguoi-dat`} className={styles.cardTitle}>
          Thông tin người đặt
        </h2>
        <p className={styles.cardLead}>
          <i className="bi bi-person me-1" aria-hidden="true" />
          Đã tự điền từ hồ sơ. Nhập họ tên không dấu như trên giấy tờ.
        </p>
        <div className={styles.fieldGrid}>
          <FormField
            label="Họ"
            autoComplete="family-name"
            className={styles.upper}
            error={errors.holder?.lastName?.message}
            {...register("holder.lastName")}
          />
          <FormField
            label="Tên đệm và tên"
            autoComplete="given-name"
            className={styles.upper}
            error={errors.holder?.firstName?.message}
            {...register("holder.firstName")}
          />
          <FormField label="Email" type="email" autoComplete="email" error={errors.holder?.email?.message} {...register("holder.email")} />
          <FormField
            label="Số điện thoại"
            type="tel"
            autoComplete="tel"
            hint="Khách sạn liên hệ qua số này khi cần"
            error={errors.holder?.phone?.message}
            {...register("holder.phone")}
          />
        </div>
      </section>

      {data.rooms.map((room, i) => {
        const guestErrors = errors.guests?.[i];
        const usesHolder = i === 0 && sameAsHolder;
        return (
          <section key={i} className={styles.card} aria-labelledby={`${ids}-phong-${i}`}>
            <h2 id={`${ids}-phong-${i}`} className={styles.cardTitle}>
              Khách ở phòng {i + 1}
            </h2>
            <p className={styles.cardLead}>
              {room.name} · {room.guests}
            </p>
            {i === 0 && (
              <div className="form-check mb-3">
                <input id={`${ids}-cung-nguoi-dat`} type="checkbox" className="form-check-input" {...register("guests.0.sameAsHolder")} />
                <label htmlFor={`${ids}-cung-nguoi-dat`} className="form-check-label">
                  Tôi là khách lưu trú
                </label>
              </div>
            )}
            {usesHolder ? (
              // Không phải ô nhập: chỉ nhắc lại tên người đặt, sửa ở phần trên
              <p className={styles.sameGuest}>
                <i className="bi bi-person-check me-2" aria-hidden="true" />
                {`${holderLast ?? ""} ${holderFirst ?? ""}`.trim().toUpperCase() || "Tên người đặt ở trên"}
              </p>
            ) : (
              <div className={styles.fieldGrid}>
                <FormField
                  label="Họ"
                  className={styles.upper}
                  autoComplete="off"
                  error={guestErrors && "lastName" in guestErrors ? guestErrors.lastName?.message : undefined}
                  {...register(`guests.${i}.lastName`)}
                />
                <FormField
                  label="Tên đệm và tên"
                  className={styles.upper}
                  autoComplete="off"
                  error={guestErrors && "firstName" in guestErrors ? guestErrors.firstName?.message : undefined}
                  {...register(`guests.${i}.firstName`)}
                />
              </div>
            )}
          </section>
        );
      })}

      <section className={styles.card} aria-labelledby={`${ids}-yeu-cau`}>
        <h2 id={`${ids}-yeu-cau`} className={styles.cardTitle}>
          Yêu cầu đặc biệt
        </h2>
        <p className={styles.cardLead} id={`${ids}-yeu-cau-goi-y`}>
          Không bắt buộc. Khách sạn sẽ cố gắng đáp ứng, viết tiếng Anh để khách sạn dễ đọc.
        </p>
        <label htmlFor={`${ids}-ghi-chu`} className="visually-hidden">
          Yêu cầu đặc biệt
        </label>
        <textarea
          id={`${ids}-ghi-chu`}
          rows={3}
          maxLength={REMARKS_MAX}
          className={`form-control ${errors.remarks ? "is-invalid" : ""}`}
          placeholder="Ví dụ: phòng tầng cao, nhận phòng muộn…"
          aria-describedby={`${ids}-yeu-cau-goi-y ${ids}-dem`}
          aria-invalid={errors.remarks ? true : undefined}
          {...register("remarks")}
        />
        <div className={styles.counter} id={`${ids}-dem`}>
          {(remarks ?? "").length}/{REMARKS_MAX} ký tự
        </div>
        {errors.remarks && <div className="invalid-feedback d-block">{errors.remarks.message}</div>}
      </section>

      <div className={styles.agree}>
        <div className="form-check">
          <input
            id={`${ids}-dong-y`}
            type="checkbox"
            className={`form-check-input ${errors.agree ? "is-invalid" : ""}`}
            aria-invalid={errors.agree ? true : undefined}
            aria-describedby={errors.agree ? `${ids}-dong-y-loi` : undefined}
            {...register("agree")}
          />
          <label htmlFor={`${ids}-dong-y`} className="form-check-label">
            Tôi đồng ý với Điều khoản đặt phòng và Chính sách huỷ của khách sạn
          </label>
        </div>
        {errors.agree && (
          <div id={`${ids}-dong-y-loi`} className="invalid-feedback d-block">
            {errors.agree.message}
          </div>
        )}
      </div>
    </>
  );
}
