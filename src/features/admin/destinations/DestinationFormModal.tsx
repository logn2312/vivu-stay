"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useRef, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { useController, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import SafeImage from "@/components/common/SafeImage";
import TextAreaField from "@/components/common/TextAreaField";
import { compressImage, DESTINATION_IMAGE } from "@/lib/image";
import { IMAGE_MAX_BYTES, IMAGE_TYPES } from "@/schemas/account";
import { DESTINATION_IMAGE_MAX_LENGTH, destinationSchema, type DestinationInput, type DestinationValues } from "@/schemas/admin";
import { useCreateDestinationMutation, useUpdateDestinationMutation } from "@/services/appApi";
import type { AppError, Destination } from "@/types/app";
import CityCombobox from "./CityCombobox";
import styles from "../Admin.module.scss";

interface DestinationFormModalProps {
  destination: Destination | null; // null = thêm mới
  taken: Set<string>; // thành phố đã có (trừ chính điểm đến đang sửa)
  onClose: () => void;
}

const DESCRIPTION_MAX = 200;

function toForm(d: Destination | null): DestinationInput {
  return d
    ? {
        cityName: d.cityName,
        displayName: d.displayName,
        countryCode: d.countryCode,
        image: d.image,
        description: d.description,
      }
    : {
        cityName: "",
        displayName: "",
        countryCode: "VN",
        image: "",
        description: "",
      };
}

// Thêm / sửa điểm đến nổi bật (mục 7.10, 7.12 báo cáo): thành phố chọn từ LiteAPI, tên hiển thị có dấu,
// ảnh tải lên được cắt khung 5:4 và nén trên trình duyệt như ảnh đại diện
export default function DestinationFormModal({ destination, taken, onClose }: DestinationFormModalProps) {
  const ids = useId();
  const editing = destination !== null;
  const fileRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [createDestination] = useCreateDestinationMutation();
  const [updateDestination] = useUpdateDestinationMutation();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<DestinationInput, unknown, DestinationValues>({
    resolver: zodResolver(destinationSchema),
    defaultValues: toForm(destination), // trang cha đổi key mỗi lần mở
    mode: "onTouched",
  });
  const { field: cityField } = useController({ control, name: "cityName" });
  const [image, description] = useWatch({ control, name: ["image", "description"] });

  // Chọn thành phố: tên hiển thị còn trống thì điền sẵn tên có dấu ("Hue" → "Huế"), admin sửa lại được
  function chooseCity(city: string, label: string) {
    cityField.onChange(city);
    if (city && !getValues("displayName").trim()) setValue("displayName", label, { shouldDirty: true, shouldValidate: true });
  }

  async function pickImage(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = ""; // chọn lại đúng file cũ vẫn chạy onChange
    if (!file) return;
    setImageError(null);
    if (!IMAGE_TYPES.includes(file.type)) return setImageError("Chỉ nhận ảnh JPG, PNG hoặc WEBP");
    if (file.size > IMAGE_MAX_BYTES) return setImageError("Ảnh tối đa 2 MB");
    setProcessing(true);
    try {
      const dataUrl = await compressImage(file, DESTINATION_IMAGE.width, DESTINATION_IMAGE.height, 0.8);
      if (dataUrl.length > DESTINATION_IMAGE_MAX_LENGTH) setImageError("Ảnh sau khi nén vẫn quá lớn, hãy chọn ảnh khác");
      else setValue("image", dataUrl, { shouldDirty: true, shouldValidate: true });
    } catch {
      setImageError("Không đọc được ảnh này, hãy chọn ảnh khác");
    } finally {
      setProcessing(false);
    }
  }

  const submit = handleSubmit(async (values) => {
    try {
      if (editing) await updateDestination({ id: destination.id, body: values }).unwrap();
      else await createDestination(values).unwrap();
      toast.success(editing ? `Đã lưu ${values.displayName}` : `Đã thêm ${values.displayName} vào điểm đến nổi bật`);
      onClose();
    } catch (e) {
      const error = e as AppError;
      if (error.status === 409) setError("cityName", { message: error.message });
      else setError("root", { message: error.message });
    }
  });

  const busy = isSubmitting || processing;

  return (
    <Modal
      show
      onHide={isSubmitting ? () => undefined : onClose}
      centered
      aria-labelledby={`${ids}-tieu-de`}
      backdrop={isSubmitting ? "static" : true}
    >
      <form noValidate onSubmit={submit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Đóng">
          <Modal.Title id={`${ids}-tieu-de`} as="h2" className="h5 fw-bold">
            {editing ? "Sửa điểm đến" : "Thêm điểm đến"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <CityCombobox value={cityField.value} onChange={chooseCity} taken={taken} error={errors.cityName?.message} />
          <FormField
            label="Tên hiển thị"
            placeholder="Ví dụ: Huế"
            hint="Tên có dấu hiện ở trang chủ"
            error={errors.displayName?.message}
            {...register("displayName")}
          />
          <FormField label="Mã quốc gia" value="VN" disabled readOnly hint="Vivu Stay hiện chỉ tìm khách sạn ở Việt Nam" />
          <TextAreaField
            label="Mô tả ngắn"
            rows={2}
            maxLength={DESCRIPTION_MAX}
            length={description?.length ?? 0}
            placeholder="Ví dụ: Kinh thành, lăng tẩm và sông Hương"
            error={errors.description?.message}
            {...register("description")}
          />

          <div className={styles.imageField}>
            <div className={styles.imagePreview}>
              <SafeImage src={image} alt={image ? "Ảnh điểm đến (xem trước)" : "Chưa có ảnh"} fill sizes="128px" className={styles.cover} />
            </div>
            <div>
              <p className="form-label fw-semibold small mb-1">Ảnh</p>
              <p id={`${ids}-anh`} className={styles.hint}>
                JPG, PNG hoặc WEBP, tối đa 2 MB. Ảnh được cắt khung 5:4 và nén trước khi lưu.
              </p>
              <div className={`d-flex flex-wrap gap-2 ${styles.fileButton}`}>
                <input
                  ref={fileRef}
                  id={`${ids}-file`}
                  type="file"
                  accept={IMAGE_TYPES.join(",")}
                  className="visually-hidden"
                  aria-describedby={`${ids}-anh`}
                  disabled={busy}
                  onChange={(e) => pickImage(e.target.files?.[0])}
                />
                <label htmlFor={`${ids}-file`} className={`btn btn-sm btn-outline-dark ${busy ? "disabled" : ""}`}>
                  <i className="bi bi-camera me-2" aria-hidden="true" />
                  {processing ? "Đang xử lý…" : image ? "Đổi ảnh" : "Chọn ảnh"}
                </label>
                {image && (
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger"
                    disabled={busy}
                    onClick={() => setValue("image", "", { shouldDirty: true })}
                  >
                    Bỏ ảnh
                  </button>
                )}
              </div>
              {(imageError || errors.image) && (
                <p className="text-danger small mt-2 mb-0" role="alert">
                  {imageError ?? errors.image?.message}
                </p>
              )}
            </div>
          </div>

          {errors.root && (
            <div className="alert alert-danger mb-0" role="alert">
              {editing ? "Chưa lưu được" : "Chưa thêm được"}: {errors.root.message}.
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-dark" onClick={onClose} disabled={isSubmitting}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-dark" disabled={busy || (editing && !isDirty)}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang lưu…" : "Lưu"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
