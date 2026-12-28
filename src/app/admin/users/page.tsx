import type { Metadata } from "next";
import { Suspense } from "react";
import AdminPageSkeleton from "@/features/admin/AdminPageSkeleton";
import UsersView from "@/features/admin/users/UsersView";

export const metadata: Metadata = { title: "Người dùng" };

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <UsersView />
    </Suspense>
  );
}
