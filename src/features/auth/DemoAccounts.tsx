"use client";

import { useState } from "react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import { appApi } from "@/services/appApi";
import { resetDb } from "@/services/mock/db";
import { clearToken } from "@/services/token";
import { noSession } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";
import styles from "./DemoAccounts.module.scss";

// Khớp với seed.json
export const DEMO_ACCOUNTS = [
  { role: "USER", email: "user@vivustay.demo", password: "User@123" },
  { role: "ADMIN", email: "admin@vivustay.demo", password: "Admin@123" },
] as const;

type DemoAccount = (typeof DEMO_ACCOUNTS)[number];

// Hộp tài khoản demo cho hội đồng + nút khôi phục dữ liệu mẫu
export default function DemoAccounts({ onUse }: { onUse: (account: DemoAccount) => void }) {
  const dispatch = useAppDispatch();
  const [confirming, setConfirming] = useState(false);

  function handleReset() {
    resetDb();
    clearToken(); // resetDb xoá hết phiên, token cũ không còn dùng được
    dispatch(noSession());
    dispatch(appApi.util.resetApiState());
    setConfirming(false);
    toast.success("Đã khôi phục dữ liệu mẫu");
  }

  return (
    <div className={styles.box}>
      <h2 className="h6 fw-bold mb-2">Tài khoản demo cho hội đồng</h2>
      <ul className="list-unstyled mb-0">
        {DEMO_ACCOUNTS.map((account) => (
          <li key={account.role} className={styles.row}>
            <span className={`${styles.badge} ${account.role === "ADMIN" ? styles.admin : ""}`}>{account.role}</span>
            <span className={styles.info}>
              {account.email}
              <span className="d-block small text-body-secondary">Mật khẩu: {account.password}</span>
            </span>
            <button type="button" className="btn btn-link fw-semibold p-1" onClick={() => onUse(account)}>
              Dùng<span className="visually-hidden"> tài khoản {account.role}</span>
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="btn btn-link btn-sm px-0 mt-2" onClick={() => setConfirming(true)}>
        <i className="bi bi-arrow-counterclockwise me-1" aria-hidden="true" />
        Khôi phục dữ liệu mẫu
      </button>

      <ConfirmDialog
        show={confirming}
        title="Khôi phục dữ liệu mẫu?"
        confirmLabel="Khôi phục"
        danger
        onConfirm={handleReset}
        onCancel={() => setConfirming(false)}
      >
        Tài khoản tự tạo, đánh giá, danh sách yêu thích và mọi thay đổi trong trang quản trị sẽ bị xoá, dữ liệu trở về như lúc đầu.
        Thao tác này chỉ ảnh hưởng trình duyệt đang dùng.
      </ConfirmDialog>
    </div>
  );
}
