"use client";

import { useId, useState, type InputHTMLAttributes, type Ref } from "react";
import styles from "./FormField.module.scss";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string; // lấy từ formState.errors của react-hook-form
  hint?: string; // gợi ý dưới ô, ẩn khi đang có lỗi
  icon?: string; // lớp bootstrap-icons đặt trong ô, ví dụ "bi-envelope"
  ref?: Ref<HTMLInputElement>; // React 19: ref là prop thường, nhận được từ {...register("email")}
}

// Ô nhập có label, lỗi và gợi ý gắn bằng aria-describedby.
// type="password" thì tự có nút hiện/ẩn mật khẩu.
export default function FormField({ label, error, hint, icon, type = "text", id, ref, className, ...inputProps }: FormFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hintId = `${inputId}-goi-y`;
  const errorId = `${inputId}-loi`;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const showHint = hint && !error;

  const inputClass = [
    "form-control",
    error && "is-invalid",
    icon && styles.withIcon,
    isPassword && styles.withToggle,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`mb-3 ${className ?? ""}`}>
      <label htmlFor={inputId} className="form-label fw-semibold small">
        {label}
      </label>
      <div className={styles.control}>
        {icon && <i className={`bi ${icon} ${styles.icon}`} aria-hidden="true" />}
        <input
          ref={ref}
          id={inputId}
          type={isPassword && showPassword ? "text" : type}
          className={inputClass}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : showHint ? hintId : undefined}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            aria-label="Hiện mật khẩu"
            aria-pressed={showPassword}
            onClick={() => setShowPassword((v) => !v)}
          >
            <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true" />
          </button>
        )}
      </div>
      {showHint && (
        <div id={hintId} className="form-text">
          {hint}
        </div>
      )}
      {error && (
        <div id={errorId} className="invalid-feedback d-block">
          {error}
        </div>
      )}
    </div>
  );
}
