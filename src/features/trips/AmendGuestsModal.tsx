"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import FormField from "@/components/common/FormField";
import { amendSchema, type AmendInput, type AmendValues } from "@/schemas/booking";
import { useAmendBookingMutation } from "@/services/liteApi";
import type { AppError } from "@/types/app";
import type { Booking } from "@/types/lite";
import styles from "./BookingDetail.module.scss";

interface AmendGuestsModalProps {
  booking: Booking;
  roomNames: string[]; // tên phòng theo thứ tự phòng 1, 2…
  show: boolean;
  onClose: () => void;
}

function defaults(booking: Booking): AmendInput {
  const rooms = [...booking.bookedRooms].sort((a, b) => a.occupancy_number - b.occupancy_number);
  return {
    holder: { lastName: booking.holder.lastName, firstName: booking.holder.firstName, email: booking.holder.email },
    guests: rooms.map((r) => ({ lastName: r.guests?.[0]?.lastName ?? "", firstName: r.guests?.[0]?.firstName ?? "" })),
  };
}

// Sửa tên, email người đặt và tên khách từng phòng: PUT /bookings/{id}/amend (mục 7.6 báo cáo)
export default function AmendGuestsModal({ booking, roomNames, show, onClose }: AmendGuestsModalProps) {
  const [amend] = useAmendBookingMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<AmendInput, unknown, AmendValues>({
    resolver: zodResolver(amendSchema),
    values: defaults(booking), // values (không phải defaultValues): đơn tải lại sau khi sửa thì form theo dữ liệu mới
    mode: "onTouched",
  });

  const rooms = [...booking.bookedRooms].sort((a, b) => a.occupancy_number - b.occupancy_number);

  // Nút Lưu tắt khi isSubmitting; lỡ gửi hai lần thì cũng chỉ ghi cùng một dữ liệu, không tạo gì mới
  const submit = handleSubmit(async (values) => {
    try {
      // Gửi đủ email và số điện thoại: thiếu trường nào LiteAPI xoá trắng trường đó (đã thử)
      await amend({
        bookingId: booking.bookingId,
        body: {
          holder: { ...values.holder, phone: booking.holder.phone },
          guests: rooms.map((r, i) => ({
            occupancyNumber: r.occupancy_number,
            ...values.guests[i],
            email: values.holder.email,
            phone: r.guests?.[0]?.phone || booking.holder.phone,
          })),
        },
      }).unwrap();
      toast.success("Đã cập nhật thông tin khách");
      onClose();
    } catch (e) {
      setError("root", { message: (e as AppError).message });
    }
  });

  function close() {
    if (isSubmitting) return;
    reset();
    onClose();
  }

  return (
    <Modal show={show} onHide={close} centered size="lg" aria-labelledby="sua-thong-tin-khach" backdrop={isSubmitting ? "static" : true}>
      <form noValidate onSubmit={submit}>
        <Modal.Header closeButton={!isSubmitting} closeLabel="Đóng">
          <Modal.Title id="sua-thong-tin-khach" as="h2" className="h5 fw-bold">
            Sửa thông tin khách
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className={styles.muted}>Nhập họ tên không dấu như trên giấy tờ tuỳ thân. Khách sạn nhận thông tin mới ngay sau khi lưu.</p>

          <fieldset className={styles.fieldset}>
            <legend>Người đặt</legend>
            <div className={styles.fieldGrid}>
              <FormField label="Họ" autoComplete="family-name" className={styles.upper} error={errors.holder?.lastName?.message} {...register("holder.lastName")} />
              <FormField
                label="Tên đệm và tên"
                autoComplete="given-name"
                className={styles.upper}
                error={errors.holder?.firstName?.message}
                {...register("holder.firstName")}
              />
              <FormField label="Email" type="email" autoComplete="email" error={errors.holder?.email?.message} {...register("holder.email")} />
              <FormField
                label="Số điện thoại"
                value={booking.holder.phone}
                disabled
                readOnly
                hint="Số điện thoại người đặt không đổi được sau khi đặt phòng"
              />
            </div>
          </fieldset>

          {rooms.map((r, i) => (
            <fieldset key={r.occupancy_number} className={styles.fieldset}>
              <legend>
                Khách phòng {i + 1}
                {roomNames[i] ? ` · ${roomNames[i]}` : ""}
              </legend>
              <div className={styles.fieldGrid}>
                <FormField
                  label="Họ"
                  className={styles.upper}
                  error={errors.guests?.[i]?.lastName?.message}
                  {...register(`guests.${i}.lastName`)}
                />
                <FormField
                  label="Tên đệm và tên"
                  className={styles.upper}
                  error={errors.guests?.[i]?.firstName?.message}
                  {...register(`guests.${i}.firstName`)}
                />
              </div>
            </fieldset>
          ))}

          {errors.root && (
            <div className="alert alert-danger mb-0" role="alert">
              Chưa lưu được: {errors.root.message}.
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-dark" onClick={close} disabled={isSubmitting}>
            Huỷ bỏ
          </button>
          <button type="submit" className="btn btn-dark" disabled={!isDirty || isSubmitting}>
            {isSubmitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
            {isSubmitting ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </Modal.Footer>
      </form>
    </Modal>
  );
}
