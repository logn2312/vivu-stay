import type { Metadata } from "next";
import AdminShell from "@/features/admin/AdminShell";

// Trang quản trị có khung riêng (menu bên trái), không dùng Header + Footer của trang khách
export const metadata: Metadata = {
  title: { template: "%s · Quản trị | Vivu Stay", default: "Quản trị | Vivu Stay" },
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
