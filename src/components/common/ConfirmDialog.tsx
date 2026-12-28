"use client";

import Modal from "react-bootstrap/Modal";

interface ConfirmDialogProps {
  show: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  danger?: boolean; // hành động phá huỷ (xoá, huỷ đơn) thì nút màu đỏ
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// Hộp thoại "Bạn chắc chứ?" dùng chung: khôi phục dữ liệu, huỷ đơn, xoá người dùng...
export default function ConfirmDialog({ show, title, children, confirmLabel, danger, pending, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <Modal show={show} onHide={onCancel} centered aria-labelledby="hop-thoai-xac-nhan">
      <Modal.Header closeButton closeLabel="Đóng">
        <Modal.Title id="hop-thoai-xac-nhan" as="h2" className="h5 fw-bold">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <button type="button" className="btn btn-outline-dark" onClick={onCancel}>
          Quay lại
        </button>
        <button type="button" className={`btn ${danger ? "btn-danger" : "btn-dark"}`} disabled={pending} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
