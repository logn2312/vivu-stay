"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import AuthLink from "@/components/layout/AuthLink";
import { registerSchema, type RegisterInput } from "@/schemas/auth";
import { useRegisterMutation } from "@/services/appApi";
import { isAppError } from "@/services/http";
import AuthShell from "./AuthShell";
import GuestRedirect from "./GuestRedirect";
import SubmitButton from "./SubmitButton";

export default function RegisterView() {
  const [registerAccount] = useRegisterMutation();
  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(async ({ fullName, email, phone, password }) => {
    try {
      const { user } = await registerAccount({ fullName, email, phone, password }).unwrap();
      toast.success(`Tạo tài khoản thành công. Chào ${user.fullName}!`);
    } catch (error) {
      const message = isAppError(error) ? error.message : "Đăng ký chưa được, vui lòng thử lại";
      // Email trùng thì báo ngay tại ô email (mục 7.9 báo cáo)
      if (isAppError(error) && error.status === 409) setError("email", { message }, { shouldFocus: true });
      else setError("root", { message });
    }
  });

  return (
    <AuthShell
      title="Đăng ký"
      switchText={
        <>
          Đã có tài khoản?{" "}
          <AuthLink href="/login" className="fw-semibold">
            Đăng nhập
          </AuthLink>
        </>
      }
      asideTitle="Tạo tài khoản Vivu Stay"
      asideText="Lưu khách sạn yêu thích, quản lý chuyến đi và viết đánh giá sau kỳ nghỉ."
      image="https://static.cupid.travel/hotels/403921695.jpg"
    >
      <Suspense>
        <GuestRedirect />
      </Suspense>

      <form onSubmit={onSubmit} noValidate>
        <FormField label="Họ và tên" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
        <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
        <FormField
          label="Số điện thoại"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="0901 234 567"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <FormField
          label="Mật khẩu"
          type="password"
          autoComplete="new-password"
          hint="8–32 ký tự, có chữ hoa, chữ thường và số"
          error={errors.password?.message}
          {...register("password", {
            // Sửa mật khẩu khi đã gõ ô xác nhận thì kiểm tra lại ô đó, để lỗi "chưa khớp" cập nhật theo
            onChange: () => {
              if (getValues("confirmPassword")) trigger("confirmPassword");
            },
          })}
        />
        <FormField
          label="Xác nhận mật khẩu"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {errors.root && (
          <div className="alert alert-danger py-2" role="alert">
            {errors.root.message}
          </div>
        )}

        <SubmitButton pending={isSubmitting}>Tạo tài khoản</SubmitButton>
      </form>
    </AuthShell>
  );
}
