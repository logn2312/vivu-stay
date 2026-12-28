"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Suspense } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import AuthLink from "@/components/layout/AuthLink";
import { loginSchema, type LoginInput } from "@/schemas/auth";
import { useLoginMutation } from "@/services/appApi";
import { isAppError } from "@/services/http";
import AuthShell from "./AuthShell";
import DemoAccounts from "./DemoAccounts";
import GuestRedirect from "./GuestRedirect";
import SubmitButton from "./SubmitButton";

export default function LoginView() {
  const [login] = useLoginMutation();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched", // báo lỗi khi rời ô, sau đó kiểm tra lại mỗi lần gõ
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { user } = await login(values).unwrap();
      toast.success(`Chào mừng trở lại, ${user.fullName}`);
      // Không chuyển trang ở đây: GuestRedirect thấy đã đăng nhập sẽ tự chuyển
    } catch (error) {
      setError("root", { message: isAppError(error) ? error.message : "Đăng nhập chưa được, vui lòng thử lại" });
    }
  });

  return (
    <AuthShell
      title="Đăng nhập"
      switchText={
        <>
          Chưa có tài khoản?{" "}
          <AuthLink href="/register" className="fw-semibold">
            Đăng ký ngay
          </AuthLink>
        </>
      }
      asideTitle="Chào mừng trở lại"
      asideText="Đăng nhập để xem chuyến đi, lưu khách sạn yêu thích và đặt phòng nhanh hơn."
      image="https://static.cupid.travel/hotels/444258454.jpg"
    >
      <Suspense>
        <GuestRedirect />
      </Suspense>

      <form onSubmit={onSubmit} noValidate>
        <FormField
          label="Email"
          type="email"
          icon="bi-envelope"
          autoComplete="email"
          placeholder="ban@example.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        {errors.root && (
          <div className="alert alert-danger py-2" role="alert">
            {errors.root.message}
          </div>
        )}

        <SubmitButton pending={isSubmitting}>Đăng nhập</SubmitButton>
      </form>

      <DemoAccounts
        onUse={(account) => {
          setValue("email", account.email, { shouldValidate: true });
          setValue("password", account.password, { shouldValidate: true });
        }}
      />
    </AuthShell>
  );
}
