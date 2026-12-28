"use client";

import { useEffect, useState } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { toast } from "sonner";
import Avatar from "@/components/common/Avatar";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import { useSearchParamsState } from "@/hooks/useSearchParamsState";
import { formatDate } from "@/lib/date";
import { formatNumber } from "@/lib/format";
import { USERS_PAGE_SIZE, usersQuerySchema } from "@/schemas/admin";
import { useDeleteUserMutation, useGetUsersQuery, useSetUserStatusMutation } from "@/services/appApi";
import type { AppError, User } from "@/types/app";
import AdminPageSkeleton from "../AdminPageSkeleton";
import AdminToolbar from "../AdminToolbar";
import { useAdminAccess } from "../useAdminAccess";
import UserFormModal from "./UserFormModal";
import styles from "../Admin.module.scss";

const ROLE_OPTIONS = [
  { value: "", label: "Mọi vai trò" },
  { value: "USER", label: "Người dùng (USER)" },
  { value: "ADMIN", label: "Quản trị (ADMIN)" },
];
const STATUS_OPTIONS = [
  { value: "", label: "Mọi trạng thái" },
  { value: "ACTIVE", label: "Hoạt động" },
  { value: "LOCKED", label: "Đã khoá" },
];

type Pending = { kind: "lock" | "delete"; user: User };
type FormState = { user: User | null; key: number } | null; // key đổi mỗi lần mở để form bắt đầu lại từ đầu

function RoleBadge({ role }: { role: User["role"] }) {
  return <span className={role === "ADMIN" ? styles.roleAdmin : styles.roleUser}>{role}</span>;
}

function StatusBadge({ status }: { status: User["status"] }) {
  return status === "ACTIVE" ? (
    <span className={styles.statusActive}>Hoạt động</span>
  ) : (
    <span className={styles.statusLocked}>Đã khoá</span>
  );
}

// /admin/users (mục 7.10 báo cáo, wireframe 13): tìm, lọc, phân trang, thêm / sửa, khoá / mở khoá, xoá.
// Tìm kiếm, bộ lọc, trang nằm trên URL như trang kết quả tìm kiếm
export default function UsersView() {
  const { ready, user: me } = useAdminAccess();
  const [params, update] = useSearchParamsState();
  const query = usersQuerySchema.parse({
    page: params.get("page") ?? undefined,
    pageSize: USERS_PAGE_SIZE,
    keyword: params.get("q") ?? undefined,
    role: params.get("role") ?? undefined,
    status: params.get("status") ?? undefined,
  });
  const { data, isLoading, isError, error, isFetching, refetch } = useGetUsersQuery(query, { skip: !ready });

  const [form, setForm] = useState<FormState>(null);
  // Giữ lại thao tác cuối kể cả khi đã đóng, để chữ trong hộp thoại không đổi trong lúc hộp thoại mờ dần
  const [pending, setPending] = useState<Pending | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [setStatus, statusState] = useSetUserStatusMutation();
  const [deleteUser, deleteState] = useDeleteUserMutation();

  const filtered = Boolean(query.keyword || query.role || query.status);
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  // Xoá người cuối cùng của trang cuối, hoặc sửa URL thành ?page=99: về trang cuối còn dữ liệu
  const pageTooFar = data !== undefined && data.items.length === 0 && data.total > 0 && query.page > totalPages;
  useEffect(() => {
    if (pageTooFar) update({ page: String(totalPages) }, { keepPage: true });
  }, [pageTooFar, totalPages, update]);

  const openForm = (user: User | null) => setForm((f) => ({ user, key: (f?.key ?? 0) + 1 }));
  const ask = (next: Pending) => {
    setPending(next);
    setConfirmOpen(true);
  };

  async function confirmPending() {
    if (!pending) return;
    const { kind, user } = pending;
    try {
      if (kind === "lock") {
        const next = user.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
        await setStatus({ id: user.id, status: next }).unwrap();
        toast.success(next === "LOCKED" ? `Đã khoá tài khoản ${user.fullName}` : `Đã mở khoá tài khoản ${user.fullName}`);
      } else {
        await deleteUser(user.id).unwrap();
        toast.success(`Đã xoá tài khoản ${user.fullName}`);
      }
      setConfirmOpen(false);
    } catch (e) {
      toast.error((e as AppError).message);
    }
  }

  // Ba thao tác của một dòng; tài khoản của chính mình thì chỉ sửa được
  function actionsFor(user: User) {
    const self = user.id === me?.id;
    const locked = user.status === "LOCKED";
    return [
      { id: "edit", label: "Sửa", icon: "bi-pencil", danger: false, disabled: false, run: () => openForm(user) },
      {
        id: "lock",
        label: locked ? "Mở khoá" : "Khoá",
        icon: locked ? "bi-unlock" : "bi-lock",
        danger: false,
        disabled: self,
        run: () => ask({ kind: "lock", user }),
      },
      { id: "delete", label: "Xoá", icon: "bi-trash3", danger: true, disabled: self, run: () => ask({ kind: "delete", user }) },
    ];
  }

  if (!ready || isLoading) return <AdminPageSkeleton />;

  const range =
    data && data.total > 0
      ? `${formatNumber((data.page - 1) * data.pageSize + 1)}–${formatNumber((data.page - 1) * data.pageSize + data.items.length)}`
      : "0";

  return (
    <>
      <AdminToolbar
        title="Người dùng"
        subtitle={data ? `${formatNumber(data.total)} tài khoản${filtered ? " phù hợp" : ""}` : undefined}
        addLabel="Thêm người dùng"
        onAdd={() => openForm(null)}
        search={{ value: query.keyword, placeholder: "Tìm theo tên hoặc email", onChange: (q) => update({ q }) }}
        filters={[
          { id: "role", label: "Lọc theo vai trò", value: query.role ?? "", options: ROLE_OPTIONS, onChange: (role) => update({ role }) },
          {
            id: "status",
            label: "Lọc theo trạng thái",
            value: query.status ?? "",
            options: STATUS_OPTIONS,
            onChange: (status) => update({ status }),
          },
        ]}
      />

      {isError || !data ? (
        <ErrorState
          message={`Chưa tải được danh sách người dùng: ${(error as AppError | undefined)?.message ?? "lỗi không rõ"}.`}
          onRetry={refetch}
        />
      ) : (
        <section
          className={`${styles.panel} ${isFetching ? styles.refreshing : ""}`}
          aria-label="Danh sách người dùng"
          aria-busy={isFetching}
        >
          {data.items.length === 0 ? (
            <div className={styles.empty}>
              <p>{filtered ? "Không có tài khoản nào phù hợp." : "Chưa có tài khoản nào."}</p>
              {filtered && (
                <button type="button" className="btn btn-outline-dark" onClick={() => update({ q: null, role: null, status: null })}>
                  Xoá bộ lọc
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop: bảng */}
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col" className={styles.mainCol}>
                      Người dùng
                    </th>
                    <th scope="col" className={styles.wide}>
                      Số điện thoại
                    </th>
                    <th scope="col">Vai trò</th>
                    <th scope="col">Trạng thái</th>
                    <th scope="col" className={styles.wide}>
                      Ngày tạo
                    </th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div className={styles.person}>
                          <Avatar name={u.fullName} src={u.avatar} size={36} />
                          <div className={styles.personText}>
                            <p className={styles.personName}>
                              {u.fullName}
                              {u.id === me?.id && (
                                <>
                                  {" "}
                                  <span className={styles.youBadge}>Bạn</span>
                                </>
                              )}
                            </p>
                            <p className={styles.personEmail}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={`text-nowrap ${styles.wide}`}>{u.phone}</td>
                      <td>
                        <RoleBadge role={u.role} />
                      </td>
                      <td>
                        <StatusBadge status={u.status} />
                      </td>
                      <td className={`text-nowrap ${styles.wide}`}>{formatDate(u.createdAt.slice(0, 10))}</td>
                      <td>
                        <div className={styles.actions}>
                          {actionsFor(u).map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              className={a.danger ? styles.iconDanger : styles.iconButton}
                              aria-label={`${a.label} ${u.fullName}`}
                              title={a.disabled ? "Không áp dụng cho tài khoản của bạn" : a.label}
                              disabled={a.disabled}
                              onClick={a.run}
                            >
                              <i className={`bi ${a.icon}`} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Mobile: thẻ, thao tác gom vào nút "…" */}
              <ul className={styles.cards}>
                {data.items.map((u) => (
                  <li key={u.id} className={styles.mobileCard}>
                    <Avatar name={u.fullName} src={u.avatar} size={44} />
                    <div className={styles.personText}>
                      <p className={styles.personName}>
                        {u.fullName}
                        {u.id === me?.id && (
                          <>
                            {" "}
                            <span className={styles.youBadge}>Bạn</span>
                          </>
                        )}
                      </p>
                      <p className={styles.personEmail}>{u.email}</p>
                      <div className={styles.cardMeta}>
                        <RoleBadge role={u.role} />
                        <StatusBadge status={u.status} />
                        <span className="text-nowrap">{u.phone}</span>
                      </div>
                    </div>
                    <Dropdown align="end">
                      <Dropdown.Toggle className={styles.moreButton} aria-label={`Thao tác với ${u.fullName}`}>
                        <i className="bi bi-three-dots" aria-hidden="true" />
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        {actionsFor(u).map((a) => (
                          <Dropdown.Item
                            key={a.id}
                            as="button"
                            className={a.danger ? "text-danger" : undefined}
                            disabled={a.disabled}
                            onClick={a.run}
                          >
                            <i className={`bi ${a.icon} me-2`} aria-hidden="true" />
                            {a.label}
                          </Dropdown.Item>
                        ))}
                      </Dropdown.Menu>
                    </Dropdown>
                  </li>
                ))}
              </ul>

              <div className={styles.panelFoot}>
                <span className="d-none d-lg-inline">
                  Hiển thị {range} trên {formatNumber(data.total)}
                </span>
                <Pagination
                  page={data.page}
                  totalPages={totalPages}
                  onChange={(page) => update({ page: String(page) }, { history: "push" })}
                  label="Phân trang người dùng"
                />
              </div>
            </>
          )}
        </section>
      )}

      {form && <UserFormModal key={form.key} show user={form.user} isSelf={form.user?.id === me?.id} onClose={() => setForm(null)} />}

      <ConfirmDialog
        show={confirmOpen}
        title={pending?.kind === "delete" ? "Xoá tài khoản?" : pending?.user.status === "LOCKED" ? "Mở khoá tài khoản?" : "Khoá tài khoản?"}
        confirmLabel={pending?.kind === "delete" ? "Xoá tài khoản" : pending?.user.status === "LOCKED" ? "Mở khoá" : "Khoá tài khoản"}
        pendingLabel={pending?.kind === "delete" ? "Đang xoá…" : "Đang lưu…"}
        danger={pending?.kind === "delete" || pending?.user.status === "ACTIVE"}
        pending={statusState.isLoading || deleteState.isLoading}
        onConfirm={confirmPending}
        onCancel={() => setConfirmOpen(false)}
      >
        {pending?.kind === "delete" ? (
          <p className="mb-0">
            Xoá <strong>{pending.user.fullName}</strong> ({pending.user.email})? Đánh giá và danh sách yêu thích của tài khoản này cũng bị
            xoá; các đơn đặt phòng vẫn còn trong hệ thống. Thao tác này không thể hoàn tác.
          </p>
        ) : pending?.user.status === "ACTIVE" ? (
          <p className="mb-0">
            Khoá <strong>{pending.user.fullName}</strong>? Người này bị đăng xuất ngay và không đăng nhập được cho tới khi được mở khoá.
          </p>
        ) : pending ? (
          <p className="mb-0">
            Mở khoá <strong>{pending.user.fullName}</strong>? Người này đăng nhập lại được bằng mật khẩu cũ.
          </p>
        ) : null}
      </ConfirmDialog>
    </>
  );
}
