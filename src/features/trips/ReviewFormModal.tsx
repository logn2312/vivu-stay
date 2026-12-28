"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import Modal from "react-bootstrap/Modal";
import { useController, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import TextAreaField from "@/components/common/TextAreaField";
import { scoreLabel } from "@/lib/format";
import { reviewSchema, type ReviewInput, type ReviewValues } from "@/schemas/review";
import { useCreateReviewMutation, useUpdateReviewMutation } from "@/services/appApi";
import type { AppError, Review } from "@/types/app";
import styles from "./BookingDetail.module.scss";

interface ReviewFormModalProps {
  bookingId: string;
  hotelName: string;
  review?: Review; // có thì là sửa, không có thì là viết mới
  show: boolean;
  onClose: () => void;
}

const TEXT_MAX = 500;
const SCORES = Array.from({ length: 10 }, (_, i) => i + 1);

// Viết / sửa đánh giá cho khách sạn của đơn (mục 7.11 báo cáo): điểm 1–10, tiêu đề, hài lòng, chưa hài lòng
export default function ReviewFormModal({ bookingId, hotelName, review, show, onClose }: ReviewFormModalProps) {
  const ids = useId();
  const [create] = useCreateReviewMutation();
  const [update] = useUpdateReviewMutation();
  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput, unknown, ReviewValues>({
    resolver: zodResolver(reviewSchema),
    values: review
      ? { score: review.score, headline: review.headline, pros: review.pros, cons: review.cons }
      : { score: undefined as unknown as number, headline: "", pros: "", cons: "" }, // chưa chọn điểm: Zod báo "Vui lòng chọn điểm"
    mode: "onTouched",
  });
  const [pros, cons] = useWatch({ control, name: ["pros", "cons"] });
  // Radio của react-hook-form luôn trả chuỗi ("8"); dùng useController để lưu đúng số 8
  const { field: scoreField } = useController({ control, name: "score" });
  const score = scoreField.value;

  const submit = handleSubmit(async (values) => {
    try {
      if (review) await update({ id: review.id, body: values }).unwrap();
      else await create({ bookingId, ...values }).unwrap();
      toast.success(review ? "Đã cập nhật đánh giá" : "Cảm ơn bạn đã đánh giá");
      onClose();
    } catch (e) {
      setError("root", { message: (e as AppError).message });
    }
  });

  function close() {
    if (isSubmitting) return;
    reset();
    onClose();
  }

  return (
    <Modal show={show} onHide={close} centered aria-labelledby={`${ids}-tieu-de`} backdrop={isSubmitting ? "static" : true}>
      <form noValidate onSubmit={submit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Đóng">
          <Modal.Title id={`${ids}-tieu-de`} as="h2" className="h5 fw-bold">
            {review ? "Sửa đánh giá" : "Đánh giá kỳ nghỉ"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className={styles.muted}>{hotelName}</p>

          {/* Nhóm nút radio: dùng được bằng phím mũi tên, trình đọc màn hình đọc "Điểm, 8 trên 10" */}
          <fieldset className="mb-3" aria-describedby={errors.score ? `${ids}-diem-loi` : undefined}>
            <legend className="form-label fw-semibold small mb-2">
              Điểm{score ? `: ${score}/10 · ${scoreLabel(score)}` : ""}
            </legend>
            <div className={styles.scores}>
              {SCORES.map((n) => (
                <label key={n} className={styles.score}>
                  <input
                    type="radio"
                    name={scoreField.name}
                    value={n}
                    checked={score === n}
                    onChange={() => scoreField.onChange(n)}
                    onBlur={scoreField.onBlur}
                    ref={n === 1 ? scoreField.ref : undefined}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </div>
            {errors.score && (
              <div id={`${ids}-diem-loi`} className="invalid-feedback d-block">
                {errors.score.message}
              </div>
            )}
          </fieldset>

          <FormField label="Tiêu đề" placeholder="Ví dụ: Vị trí tuyệt vời, nhân viên thân thiện" maxLength={100} error={errors.headline?.message} {...register("headline")} />
          <TextAreaField
            label="Điều bạn hài lòng"
            length={(pros ?? "").length}
            maxLength={TEXT_MAX}
            error={errors.pros?.message}
            hint="Điền ít nhất một trong hai ô"
            {...register("pros")}
          />
          <TextAreaField label="Điều chưa hài lòng" length={(cons ?? "").length} maxLength={TEXT_MAX} error={errors.cons?.message} {...register("cons")} />

          {errors.root && (
            <div className="alert alert-danger mb-0" role="alert">
              {errors.root.message}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-dark" onClick={close} disabled={isSubmitting}>
            Huỷ bỏ
          </button>
          <button type="submit" className="btn btn-dark" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang gửi…" : review ? "Lưu đánh giá" : "Gửi đánh giá"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
