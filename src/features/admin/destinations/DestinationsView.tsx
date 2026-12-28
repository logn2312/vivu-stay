"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { toast } from "sonner";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import SafeImage from "@/components/common/SafeImage";
import { useSearchParamsState } from "@/hooks/useSearchParamsState";
import { normalizeSearch } from "@/lib/text";
import { useDeleteDestinationMutation, useGetDestinationsQuery, useUpdateDestinationMutation } from "@/services/appApi";
import type { AppError, Destination } from "@/types/app";
import AdminPageSkeleton from "../AdminPageSkeleton";
import AdminToolbar from "../AdminToolbar";
import { useAdminAccess } from "../useAdminAccess";
import DestinationFormModal from "./DestinationFormModal";
import styles from "../Admin.module.scss";

type FormState = { destination: Destination | null; key: number } | null;

// /admin/destinations (mục 7.10 báo cáo): thêm / sửa / xoá / sắp xếp các thành phố ở mục
// "Điểm đến nổi bật" của trang chủ. Danh sách ngắn nên lọc ngay trên trình duyệt
export default function DestinationsView() {
  const { ready } = useAdminAccess();
  const [params, update] = useSearchParamsState();
  const keyword = params.get("q") ?? "";
  const { data, isLoading, isError, error, refetch } = useGetDestinationsQuery(undefined, { skip: !ready });
  const [updateDestination, moveState] = useUpdateDestinationMutation();
  const [deleteDestination, deleteState] = useDeleteDestinationMutation();

  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<Destination | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const list = useMemo(() => data ?? [], [data]);
  const shown = useMemo(() => {
    const q = normalizeSearch(keyword);
    return q ? list.filter((d) => normalizeSearch(`${d.displayName} ${d.cityName}`).includes(q)) : list;
  }, [list, keyword]);
  const searching = keyword !== "";

  // Thành phố đã có, trừ chính điểm đến đang sửa: ô chọn thành phố đánh dấu "Đã có"
  const taken = useMemo(() => new Set(list.filter((d) => d.id !== form?.destination?.id).map((d) => d.cityName)), [list, form]);

  const openForm = (destination: Destination | null) => setForm((f) => ({ destination, key: (f?.key ?? 0) + 1 }));

  async function move(d: Destination, step: -1 | 1) {
    try {
      await updateDestination({ id: d.id, body: { order: d.order + step } }).unwrap();
    } catch (e) {
      toast.error((e as AppError).message);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    try {
      await deleteDestination(toDelete.id).unwrap();
      toast.success(`Đã xoá ${toDelete.displayName} khỏi điểm đến nổi bật`);
      setConfirmOpen(false);
    } catch (e) {
      toast.error((e as AppError).message);
    }
  }

  // Lên / xuống chỉ khi xem đủ danh sách: đang lọc thì "lên một bậc" dễ hiểu nhầm
  function actionsFor(d: Destination) {
    const moving = moveState.isLoading;
    return [
      {
        id: "up",
        label: "Lên trên",
        icon: "bi-arrow-up",
        danger: false,
        disabled: searching || moving || d.order === 1,
        run: () => move(d, -1),
      },
      {
        id: "down",
        label: "Xuống dưới",
        icon: "bi-arrow-down",
        danger: false,
        disabled: searching || moving || d.order === list.length,
        run: () => move(d, 1),
      },
      { id: "edit", label: "Sửa", icon: "bi-pencil", danger: false, disabled: false, run: () => openForm(d) },
      {
        id: "delete",
        label: "Xoá",
        icon: "bi-trash3",
        danger: true,
        disabled: false,
        run: () => {
          setToDelete(d);
          setConfirmOpen(true);
        },
      },
    ];
  }

  if (!ready || isLoading) return <AdminPageSkeleton />;

  return (
    <>
      <AdminToolbar
        title="Điểm đến nổi bật"
        subtitle={data ? `${list.length} điểm đến · hiện ở trang chủ theo đúng thứ tự này` : undefined}
        addLabel="Thêm điểm đến"
        onAdd={() => openForm(null)}
        search={{ value: keyword, placeholder: "Tìm theo tên thành phố", onChange: (q) => update({ q }) }}
      />
      {searching && <p className={styles.hint}>Đang lọc danh sách: xoá ô tìm kiếm để đổi thứ tự.</p>}

      {isError || !data ? (
        <ErrorState message={`Chưa tải được điểm đến: ${(error as AppError | undefined)?.message ?? "lỗi không rõ"}.`} onRetry={refetch} />
      ) : (
        <section
          className={`${styles.panel} ${moveState.isLoading ? styles.refreshing : ""}`}
          aria-label="Danh sách điểm đến"
          aria-busy={moveState.isLoading}
        >
          {shown.length === 0 ? (
            <div className={styles.empty}>
              <p>{searching ? "Không có điểm đến nào phù hợp." : "Chưa có điểm đến nổi bật nào. Trang chủ sẽ ẩn mục này."}</p>
              {searching ? (
                <button type="button" className="btn btn-outline-dark" onClick={() => update({ q: null })}>
                  Xoá tìm kiếm
                </button>
              ) : (
                <button type="button" className="btn btn-dark" onClick={() => openForm(null)}>
                  Thêm điểm đến
                </button>
              )}
            </div>
          ) : (
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Thứ tự</th>
                    <th scope="col" className={styles.mainCol}>
                      Điểm đến
                    </th>
                    <th scope="col">Mô tả</th>
                    <th scope="col">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <span className={styles.order}>{d.order}</span>
                      </td>
                      <td>
                        <div className={styles.person}>
                          <div className={styles.thumb}>
                            <SafeImage src={d.image} alt="" fill sizes="80px" className={styles.cover} />
                          </div>
                          <div className={styles.personText}>
                            <p className={styles.personName}>{d.displayName}</p>
                            <p className={styles.personEmail}>
                              {d.cityName} · {d.countryCode}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <p className={styles.description}>{d.description || "—"}</p>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          {actionsFor(d).map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              className={a.danger ? styles.iconDanger : styles.iconButton}
                              aria-label={`${a.label}: ${d.displayName}`}
                              title={a.label}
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

              <ul className={styles.cards}>
                {shown.map((d) => (
                  <li key={d.id} className={styles.mobileCard}>
                    <div className={styles.thumb}>
                      <SafeImage src={d.image} alt="" fill sizes="80px" className={styles.cover} />
                    </div>
                    <div className={styles.personText}>
                      <p className={styles.personName}>
                        {d.order}. {d.displayName}
                      </p>
                      <p className={styles.personEmail}>
                        {d.cityName} · {d.countryCode}
                      </p>
                      <p className={`${styles.description} mt-1`}>{d.description}</p>
                    </div>
                    <Dropdown align="end">
                      <Dropdown.Toggle className={styles.moreButton} aria-label={`Thao tác với ${d.displayName}`}>
                        <i className="bi bi-three-dots" aria-hidden="true" />
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        {actionsFor(d).map((a) => (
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
            </>
          )}
        </section>
      )}

      <p className={`${styles.hint} mt-3`}>
        Xem kết quả ở <Link href="/#diem-den-noi-bat">trang chủ</Link>.
      </p>

      {form && <DestinationFormModal key={form.key} destination={form.destination} taken={taken} onClose={() => setForm(null)} />}

      <ConfirmDialog
        show={confirmOpen}
        title="Xoá điểm đến?"
        confirmLabel="Xoá điểm đến"
        pendingLabel="Đang xoá…"
        danger
        pending={deleteState.isLoading}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      >
        <p className="mb-0">
          Xoá <strong>{toDelete?.displayName}</strong> khỏi điểm đến nổi bật? Trang chủ sẽ không còn hiện thành phố này; khách vẫn tìm được
          khách sạn ở đó.
        </p>
      </ConfirmDialog>
    </>
  );
}
