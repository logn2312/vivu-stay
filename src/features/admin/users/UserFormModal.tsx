"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import Modal from "react-bootstrap/Modal";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import { userCreateSchema, userEditFormSchema, type UserCreateValues, type UserFormInput } from "@/schemas/admin";
import { useCreateUserMutation, useUpdateUserMutation } from "@/services/appApi";
import type { AppError, User } from "@/types/app";
import styles from "../Admin.module.scss";

interface UserFormModalProps {
  show: boolean;
  user: User | null; // null = thêm mới
  isSelf: boolean; // đang sửa chính mình: không tự hạ vai trò
  onClose: () => void;
}

const EMPTY: UserFormInput = { fullName: "", email: "", phone: "", password: "", role: "USER" };

function toForm(user: User | null): UserFormInput {
  return user
    ? {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        password: "",
        role: user.role,
      }
    : EMPTY;
}

// Thêm / sửa người dùng trong Modal (wireframe 13). Thêm: đủ ô, đặt mật khẩu ban đầu.
// Sửa: email chỉ để xem (dùng để đăng nhập), không có ô mật khẩu (người dùng tự đổi ở trang tài khoản)
export default function UserFormModal({ show, user, isSelf, onClose }: UserFormModalProps) {
  const ids = useId();
  const editing = user !== null;
  const [createUser] = useCreateUserMutation();
  const [updateUser] = useUpdateUserMutation();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<UserFormInput, unknown, UserCreateValues>({
    // Hai schema cùng một bộ ô; khi sửa thì email, mật khẩu không cần kiểm tra
    resolver: zodResolver(editing ? userEditFormSchema : userCreateSchema) as Resolver<UserFormInput, unknown, UserCreateValues>,
    defaultValues: toForm(user), // trang cha đổi key mỗi lần mở, nên form luôn bắt đầu từ dữ liệu mới
    mode: "onTouched",
  });

  const submit = handleSubmit(async (values) => {
    try {
      if (editing) {
        const { fullName, phone, role } = values;
        await updateUser({ id: user.id, body: { fullName, phone, role } }).unwrap();
        toast.success(`Đã lưu thông tin ${fullName}`);
      } else {
        await createUser(values).unwrap();
        toast.success(`Đã thêm ${values.fullName}`);
      }
      onClose();
    } catch (e) {
      const error = e as AppError;
      if (error.status === 409) setError("email", { message: error.message }, { shouldFocus: true });
      else setError("root", { message: error.message });
    }
  });

  return (
    <Modal
      show={show}
      onHide={isSubmitting ? () => undefined : onClose}
      centered
      aria-labelledby={`${ids}-tieu-de`}
      backdrop={isSubmitting ? "static" : true}
    >
      <form noValidate onSubmit={submit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Đóng">
          <Modal.Title id={`${ids}-tieu-de`} as="h2" className="h5 fw-bold">
            {editing ? "Sửa người dùng" : "Thêm người dùng"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <FormField
            label="Họ và tên"
            placeholder="Nhập họ và tên"
            autoComplete="off"
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          {editing ? (
            <FormField label="Email" type="email" value={user.email} disabled readOnly hint="Email dùng để đăng nhập, không đổi được" />
          ) : (
            <FormField
              label="Email"
              type="email"
              placeholder="ban@example.com"
              autoComplete="off"
              error={errors.email?.message}
              {...register("email")}
            />
          )}
          <FormField
            label="Số điện thoại"
            type="tel"
            inputMode="tel"
            placeholder="0901 234 567"
            autoComplete="off"
            error={errors.phone?.message}
            {...register("phone")}
          />
          {!editing && (
            <FormField
              label="Mật khẩu"
              type="password"
              autoComplete="new-password"
              hint="8–32 ký tự, có chữ hoa, chữ thường và số. Người dùng đổi lại được sau khi đăng nhập."
              error={errors.password?.message}
              {...register("password")}
            />
          )}

          {isSelf ? (
            // Không dùng radio bị tắt: ô disabled thì react-hook-form gửi undefined, form báo thiếu vai trò
            <div className="mb-3">
              <p className="form-label fw-semibold small mb-1">Vai trò</p>
              <p className={styles.hint}>Quản trị (ADMIN). Bạn không thể tự đổi vai trò của chính mình.</p>
            </div>
          ) : (
            <fieldset className={styles.roleGroup}>
              <legend>Vai trò</legend>
              {(["USER", "ADMIN"] as const).map((role) => (
                <div key={role} className="form-check">
                  <input id={`${ids}-${role}`} type="radio" className="form-check-input" value={role} {...register("role")} />
                  <label htmlFor={`${ids}-${role}`} className="form-check-label">
                    {role === "USER" ? "Người dùng (USER)" : "Quản trị (ADMIN)"}
                  </label>
                </div>
              ))}
            </fieldset>
          )}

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
          <button type="submit" className="btn btn-dark" disabled={isSubmitting || (editing && !isDirty)}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang lưu…" : "Lưu"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
