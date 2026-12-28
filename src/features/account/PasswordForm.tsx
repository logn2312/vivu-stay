"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import { changePasswordSchema, type ChangePasswordInput, WRONG_CURRENT_PASSWORD } from "@/schemas/account";
import { useChangePasswordMutation } from "@/services/appApi";
import type { AppError } from "@/types/app";
import styles from "./Account.module.scss";

const EMPTY: ChangePasswordInput = { currentPassword: "", newPassword: "", confirmPassword: "" };

// Đổi mật khẩu: PUT /me/password, Mock API kiểm tra mật khẩu hiện tại (mục 7.8 báo cáo)
export default function PasswordForm() {
  const ids = useId();
  const [changePassword] = useChangePasswordMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
    mode: "onTouched",
  });

  const submit = handleSubmit(async ({ currentPassword, newPassword }) => {
    try {
      await changePassword({ currentPassword, newPassword }).unwrap(); // ô xác nhận không gửi lên
      reset(EMPTY);
      toast.success("Đã đổi mật khẩu. Các phiên đăng nhập trên thiết bị khác đã bị đăng xuất.", { duration: 6000 });
    } catch (e) {
      const error = e as AppError;
      // Sai mật khẩu hiện tại: báo ngay dưới ô đó và đưa con trỏ về ô
      if (error.message === WRONG_CURRENT_PASSWORD) {
        setError("currentPassword", { message: error.message });
        setFocus("currentPassword");
      } else setError("root", { message: error.message });
    }
  });

  return (
    <section className={styles.card} id="doi-mat-khau" aria-labelledby={`${ids}-tieu-de`}>
      <h2 id={`${ids}-tieu-de`} className={styles.cardTitle}>
        Đổi mật khẩu
      </h2>
      <form noValidate onSubmit={submit}>
        <div className={styles.passwordGrid}>
          <FormField label="Mật khẩu hiện tại" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register("currentPassword")} />
          <FormField label="Mật khẩu mới" type="password" autoComplete="new-password" error={errors.newPassword?.message} {...register("newPassword")} />
          <FormField label="Xác nhận mật khẩu mới" type="password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
        </div>
        {errors.root && (
          <div className="alert alert-danger" role="alert">
            Chưa đổi được mật khẩu: {errors.root.message}.
          </div>
        )}
        <div className={styles.formActions}>
          <span className={styles.muted}>8–32 ký tự, có chữ hoa, chữ thường và số</span>
          <button type="submit" className="btn btn-outline-dark" disabled={isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang đổi…" : "Đổi mật khẩu"}
          </button>
        </div>
      </form>
    </section>
  );
}
