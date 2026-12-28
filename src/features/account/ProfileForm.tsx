"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useMemo } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import { nationalityOptions } from "@/lib/countries";
import { todayISO } from "@/lib/date";
import { profileSchema, type ProfileInput, type ProfileValues } from "@/schemas/account";
import { useUpdateProfileMutation } from "@/services/appApi";
import type { AppError, User } from "@/types/app";
import styles from "./Account.module.scss";

function toForm(user: User): ProfileInput {
  return {
    fullName: user.fullName,
    phone: user.phone,
    birthday: user.birthday ?? "",
    nationality: (user.nationality || "VN") as ProfileInput["nationality"],
  };
}

// Thông tin cá nhân: PUT /me (wireframe 09). Email chỉ hiện, không sửa được
export default function ProfileForm({ user }: { user: User }) {
  const ids = useId();
  const options = useMemo(() => nationalityOptions(), []);
  const [updateProfile] = useUpdateProfileMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileInput, unknown, ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: toForm(user),
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    try {
      const updated = await updateProfile(values).unwrap();
      reset(toForm(updated)); // giá trị mới thành giá trị gốc: nút Lưu tắt lại cho tới lần sửa sau
      toast.success("Đã lưu hồ sơ");
    } catch (e) {
      setError("root", { message: (e as AppError).message });
    }
  });

  const nationalityHint = `${ids}-quoc-tich-goi-y`;
  const nationalityError = `${ids}-quoc-tich-loi`;

  return (
    <section className={styles.card} id="ho-so" aria-labelledby={`${ids}-tieu-de`}>
      <h2 id={`${ids}-tieu-de`} className={styles.cardTitle}>
        Thông tin cá nhân
      </h2>
      <form noValidate onSubmit={submit}>
        <div className={styles.fieldGrid}>
          <FormField label="Họ và tên" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
          <FormField label="Email" type="email" value={user.email} disabled readOnly hint="Email dùng để đăng nhập, không đổi được" />
          <FormField label="Số điện thoại" type="tel" autoComplete="tel" inputMode="tel" error={errors.phone?.message} {...register("phone")} />
          {/* max = hôm nay: lịch của trình duyệt không cho chọn ngày tương lai; Zod vẫn kiểm tra lại */}
          <FormField label="Ngày sinh" type="date" autoComplete="bday" max={todayISO()} error={errors.birthday?.message} {...register("birthday")} />
          <div className="mb-3">
            <label htmlFor={`${ids}-quoc-tich`} className="form-label fw-semibold small">
              Quốc tịch
            </label>
            <select
              id={`${ids}-quoc-tich`}
              className={`form-select ${styles.select} ${errors.nationality ? "is-invalid" : ""}`}
              aria-invalid={errors.nationality ? true : undefined}
              aria-describedby={errors.nationality ? nationalityError : nationalityHint}
              {...register("nationality")}
            >
              {options.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.name} ({o.code})
                </option>
              ))}
            </select>
            {errors.nationality ? (
              <div id={nationalityError} className="invalid-feedback d-block">
                {errors.nationality.message}
              </div>
            ) : (
              <div id={nationalityHint} className="form-text">
                Dùng khi tìm giá phòng: giá có thể khác theo quốc tịch
              </div>
            )}
          </div>
        </div>

        {errors.root && (
          <div className="alert alert-danger" role="alert">
            Chưa lưu được: {errors.root.message}.
          </div>
        )}
        <div className={styles.formActions}>
          <button type="submit" className="btn btn-dark" disabled={!isDirty || isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </section>
  );
}
