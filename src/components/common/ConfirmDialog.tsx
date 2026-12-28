"use client";

import Modal from "react-bootstrap/Modal";

interface ConfirmDialogProps {
  show: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  cancelLabel?: string; // mặc định "Quay lại"; huỷ đơn dùng "Giữ đặt phòng" cho rõ nghĩa
  pendingLabel?: string; // chữ trên nút trong lúc đang xử lý, ví dụ "Đang huỷ…"
  danger?: boolean; // hành động phá huỷ (xoá, huỷ đơn) thì nút màu đỏ
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// Hộp thoại "Bạn chắc chứ?" dùng chung: khôi phục dữ liệu, huỷ đơn, xoá người dùng...
export default function ConfirmDialog({
  show,
  title,
  children,
  confirmLabel,
  cancelLabel = "Quay lại",
  pendingLabel,
  danger,
  pending,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  // Đang xử lý thì không cho đóng (bấm ra ngoài, Esc, nút ×): người dùng phải thấy kết quả
  return (
    <Modal show={show} onHide={pending ? () => {} : onCancel} backdrop={pending ? "static" : true} keyboard={!pending} centered aria-labelledby="hop-thoai-xac-nhan">
      <Modal.Header closeButton={!pending} closeLabel="Đóng">
        <Modal.Title id="hop-thoai-xac-nhan" as="h2" className="h5 fw-bold">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-dark" onClick={onCancel} disabled={pending}>
          {cancelLabel}
        </button>
        <button type="button" className={`btn ${danger ? "btn-danger" : "btn-dark"}`} disabled={pending} onClick={onConfirm}>
          {pending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {pending && pendingLabel ? pendingLabel : confirmLabel}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
