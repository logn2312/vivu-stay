"use client";

import { useId, type Ref, type TextareaHTMLAttributes } from "react";
import styles from "./FormField.module.scss";

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  length: number; // số ký tự hiện tại (useWatch), để hiện "120/500 ký tự"
  maxLength: number;
  ref?: Ref<HTMLTextAreaElement>;
}

// Ô nhập nhiều dòng có bộ đếm ký tự; lỗi, gợi ý, bộ đếm gắn với ô bằng aria-describedby như FormField
export default function TextAreaField({ label, error, hint, length, maxLength, id, ref, className, rows = 3, ...props }: TextAreaFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = [hint && !error && `${inputId}-goi-y`, `${inputId}-dem`, error && `${inputId}-loi`].filter(Boolean).join(" ");

  return (
    <div className={`mb-3 ${className ?? ""}`}>
      <label htmlFor={inputId} className="form-label fw-semibold small">
        {label}
      </label>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        maxLength={maxLength}
        className={`form-control ${error ? "is-invalid" : ""}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      />
      <div className={styles.meta}>
        {hint && !error ? (
          <span id={`${inputId}-goi-y`} className="form-text m-0">
            {hint}
          </span>
        ) : error ? (
          <span id={`${inputId}-loi`} className="invalid-feedback d-block m-0">
            {error}
          </span>
        ) : (
          <span />
        )}
        <span id={`${inputId}-dem`} className="form-text m-0 text-nowrap">
          {length}/{maxLength} ký tự
        </span>
      </div>
    </div>
  );
}
