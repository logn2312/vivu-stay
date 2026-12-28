import type { Metadata } from "next";
import { Suspense } from "react";
import AccountView, { AccountSkeleton } from "@/features/account/AccountView";

export const metadata: Metadata = {
  title: "Tài khoản",
  description: "Hồ sơ, ảnh đại diện và mật khẩu tài khoản Vivu Stay của bạn.",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountView />
    </Suspense>
  );
}
