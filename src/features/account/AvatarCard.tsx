"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import Avatar from "@/components/common/Avatar";
import { compressAvatar } from "@/lib/image";
import { AVATAR_MAX_BYTES, AVATAR_MAX_LENGTH, AVATAR_TYPES } from "@/schemas/account";
import { useUpdateAvatarMutation } from "@/services/appApi";
import type { AppError, User } from "@/types/app";
import styles from "./Account.module.scss";

// Ảnh đại diện: chọn file → kiểm tra loại, dung lượng → nén → xem trước → Lưu (mục 7.8, 7.12 báo cáo)
export default function AvatarCard({ user }: { user: User }) {
  const ids = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [updateAvatar, { isLoading }] = useUpdateAvatarMutation();
  const busy = processing || isLoading;

  async function pick(file: File | undefined) {
    if (inputRef.current) inputRef.current.value = ""; // chọn lại đúng file cũ vẫn chạy onChange
    if (!file) return;
    setError(null);
    if (!AVATAR_TYPES.includes(file.type)) return setError("Chỉ nhận ảnh JPG, PNG hoặc WEBP");
    if (file.size > AVATAR_MAX_BYTES) return setError("Ảnh tối đa 2 MB");
    setProcessing(true);
    try {
      const dataUrl = await compressAvatar(file);
      if (dataUrl.length > AVATAR_MAX_LENGTH) setError("Ảnh sau khi nén vẫn quá lớn, hãy chọn ảnh khác");
      else setPreview(dataUrl);
    } catch {
      setError("Không đọc được ảnh này, hãy chọn ảnh khác");
    } finally {
      setProcessing(false);
    }
  }

  async function save(avatar: string) {
    try {
      await updateAvatar(avatar).unwrap();
      setPreview(null);
      toast.success(avatar ? "Đã cập nhật ảnh đại diện" : "Đã xoá ảnh đại diện");
    } catch (e) {
      setError((e as AppError).message);
    }
  }

  return (
    <section className={`${styles.card} ${styles.avatarCard}`} aria-labelledby={`${ids}-tieu-de`}>
      <div className={styles.avatarPreview}>
        {preview ? (
          <Image src={preview} alt="Ảnh đại diện mới (xem trước)" width={96} height={96} unoptimized className={styles.previewImage} />
        ) : (
          <Avatar name={user.fullName} src={user.avatar} size={96} />
        )}
      </div>
      <div className={styles.avatarText}>
        {/* Mobile không có menu bên trái: tên và email hiện ở đây (wireframe iPhone) */}
        <p className={styles.mobileIdentity}>
          <strong>{user.fullName}</strong>
          <span>{user.email}</span>
        </p>
        <h2 id={`${ids}-tieu-de`} className={styles.cardTitle}>
          Ảnh đại diện
        </h2>
        <p id={`${ids}-goi-y`} className={styles.muted}>
          JPG, PNG hoặc WEBP, tối đa 2 MB. Ảnh được cắt vuông và nén trước khi lưu.
        </p>
        {preview && <p className={styles.previewNote}>Đây là ảnh xem trước, bấm Lưu ảnh để dùng ảnh này.</p>}
        {error && (
          <p className="text-danger small mb-0" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className={styles.avatarActions}>
        <input
          ref={inputRef}
          id={`${ids}-file`}
          type="file"
          accept={AVATAR_TYPES.join(",")}
          className="visually-hidden"
          aria-describedby={`${ids}-goi-y`}
          onChange={(e) => pick(e.target.files?.[0])}
          disabled={busy}
        />
        {preview ? (
          <>
            <button type="button" className="btn btn-dark" onClick={() => save(preview)} disabled={busy}>
              {isLoading && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              Lưu ảnh
            </button>
            <button type="button" className="btn btn-outline-dark" onClick={() => setPreview(null)} disabled={busy}>
              Huỷ
            </button>
          </>
        ) : (
          <>
            {/* label trỏ tới ô chọn file: bấm như nút, dùng được bằng bàn phím nhờ ô file thật bên dưới */}
            <label htmlFor={`${ids}-file`} className={`btn btn-outline-dark ${busy ? "disabled" : ""}`}>
              <i className="bi bi-camera me-2" aria-hidden="true" />
              {processing ? "Đang xử lý…" : "Chọn ảnh"}
            </label>
            {user.avatar && (
              <button type="button" className="btn btn-link text-danger" onClick={() => save("")} disabled={busy}>
                Xoá ảnh
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
