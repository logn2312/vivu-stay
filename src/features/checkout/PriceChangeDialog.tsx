"use client";

import Modal from "react-bootstrap/Modal";
import { formatPrice } from "@/lib/format";
import styles from "./Checkout.module.scss";

interface PriceChangeDialogProps {
  show: boolean;
  oldPrice?: number; // giá lúc chọn phòng; không còn nhớ (đã tải lại trang) thì chỉ báo giá mới
  newPrice: number;
  percent: number; // priceDifferencePercent của LiteAPI
  priceChanged: boolean;
  policyChanged: boolean;
  boardChanged: boolean;
  onAccept: () => void;
  onChooseAnother: () => void;
}

// Giữ giá xong mà giá, chính sách huỷ hoặc bữa ăn khác lúc chọn: người dùng phải đồng ý trước khi đặt (mục 7.4 báo cáo)
export default function PriceChangeDialog(props: PriceChangeDialogProps) {
  const { show, oldPrice, newPrice, percent, priceChanged, policyChanged, boardChanged, onAccept, onChooseAnother } = props;
  const diff = oldPrice !== undefined ? newPrice - oldPrice : undefined;
  const title = priceChanged ? "Giá phòng đã thay đổi" : "Điều kiện phòng đã thay đổi";

  return (
    // backdrop="static": bấm ra ngoài không đóng, người dùng phải chọn một trong hai nút (hoặc nút đóng = đồng ý xem tiếp)
    <Modal show={show} onHide={onAccept} centered backdrop="static" aria-labelledby="hop-thoai-doi-gia">
      <Modal.Header closeButton closeLabel="Đóng và xem lại">
        <Modal.Title id="hop-thoai-doi-gia" as="h2" className="h5 fw-bold">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="d-flex gap-3">
          <i className="bi bi-exclamation-circle fs-4 text-primary" aria-hidden="true" />
          <span>Khách sạn vừa cập nhật lựa chọn của bạn. Vui lòng xem lại trước khi tiếp tục.</span>
        </p>
        {priceChanged && (
          <dl className={styles.priceDiff}>
            {oldPrice !== undefined && (
              <div>
                <dt>Giá lúc chọn phòng</dt>
                <dd>
                  <s>{formatPrice(oldPrice)}</s>
                </dd>
              </div>
            )}
            <div className={styles.priceDiffNew}>
              <dt>Giá mới</dt>
              <dd>{formatPrice(newPrice)}</dd>
            </div>
            {diff !== undefined ? (
              <div>
                <dt>Chênh lệch</dt>
                <dd className={diff > 0 ? "text-danger" : "text-success"}>
                  {diff > 0 ? "+" : "−"}
                  {formatPrice(Math.abs(diff))}
                </dd>
              </div>
            ) : (
              percent !== 0 && (
                <div>
                  <dt>Chênh lệch</dt>
                  <dd>{percent > 0 ? `+${percent}%` : `${percent}%`}</dd>
                </div>
              )
            )}
          </dl>
        )}
        <ul className="list-unstyled mb-0 d-grid gap-1">
          <li>
            <i className={`bi ${policyChanged ? "bi-exclamation-triangle text-danger" : "bi-check-circle text-success"} me-2`} aria-hidden="true" />
            Chính sách huỷ: {policyChanged ? "đã thay đổi, xem lại ở bước Xác nhận" : "không thay đổi"}
          </li>
          <li>
            <i className={`bi ${boardChanged ? "bi-exclamation-triangle text-danger" : "bi-check-circle text-success"} me-2`} aria-hidden="true" />
            Bữa ăn: {boardChanged ? "đã thay đổi" : "không thay đổi"}
          </li>
        </ul>
      </Modal.Body>
      <Modal.Footer className="justify-content-between">
        <button type="button" className="btn btn-outline-dark" onClick={onChooseAnother}>
          Chọn phòng khác
        </button>
        <button type="button" className="btn btn-dark" onClick={onAccept}>
          {priceChanged ? "Đồng ý với giá mới" : "Đồng ý và tiếp tục"}
        </button>
      </Modal.Footer>
    </Modal>
  );
}
