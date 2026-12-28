"use client";

import { useId, useState } from "react";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import SafeImage from "@/components/common/SafeImage";
import Skeleton from "@/components/common/Skeleton";
import { formatDate } from "@/lib/date";
import { formatPrice } from "@/lib/format";
import { bedSummary, type RoomGroup, type RoomOption } from "@/lib/rooms";
import type { SearchCriteria, SearchDraft } from "@/schemas/search";
import type { Room } from "@/types/lite";
import RoomDetailModal from "./RoomDetailModal";
import StayForm from "./StayForm";
import styles from "./HotelDetail.module.scss";

const SHOW_ROOMS = 4;

interface RoomRatesProps {
  sectionId: string; // neo cho nút "Chọn phòng" cuộn tới
  city: string;
  draft: SearchDraft;
  criteria: SearchCriteria | null;
  invalidMessage?: string; // URL có ngày sai
  stayLabel: string; // "2 đêm, 2 người lớn"
  guestsLabel: string; // "2 người lớn, 1 trẻ em"
  nights: number;
  groups: RoomGroup[];
  loading: boolean;
  slow: boolean;
  error: string | null;
  onRetry: () => void;
  onStayChange: (draft: SearchDraft) => void;
  onBook: (group: RoomGroup, option: RoomOption) => void;
}

function CancelLabel({ option }: { option: RoomOption }) {
  const { cancel } = option;
  if (!cancel.refundable) {
    return (
      <span className={`${styles.tag} ${styles.tagDanger}`}>
        <i className="bi bi-x-lg" aria-hidden="true" /> Không hoàn tiền
      </span>
    );
  }
  return (
    <span className={`${styles.tag} ${styles.tagSuccess}`}>
      <i className="bi bi-check2" aria-hidden="true" />
      {cancel.freeUntil ? ` Huỷ miễn phí trước ${cancel.freeUntil.time} ngày ${cancel.freeUntil.date}` : " Huỷ miễn phí"}
    </span>
  );
}

// Bảng phòng trống: mỗi loại phòng một khối, mỗi lựa chọn (bữa ăn × chính sách huỷ) một dòng có nút Đặt ngay
export default function RoomRates(props: RoomRatesProps) {
  const { sectionId, city, draft, criteria, invalidMessage, stayLabel, guestsLabel, nights, groups, loading, slow, error, onRetry, onStayChange, onBook } = props;
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [roomDetail, setRoomDetail] = useState<Room | null>(null);
  const visible = showAll ? groups : groups.slice(0, SHOW_ROOMS);

  const stayBar = editing || !criteria ? (
    <StayForm
      initial={draft}
      city={city}
      onSubmit={(next) => {
        setEditing(false);
        setShowAll(false);
        onStayChange(next);
      }}
      onCancel={criteria ? () => setEditing(false) : undefined}
    />
  ) : (
    <div className={styles.stayBar}>
      <div>
        <i className="bi bi-calendar3" aria-hidden="true" />
        <span>
          <small>Nhận phòng — Trả phòng</small>
          <strong>
            {formatDate(criteria.checkin)} — {formatDate(criteria.checkout)} · {nights} đêm
          </strong>
        </span>
      </div>
      <div>
        <i className="bi bi-person" aria-hidden="true" />
        <span>
          <small>Khách</small>
          <strong>{guestsLabel}</strong>
        </span>
      </div>
      <button type="button" className="btn btn-outline-dark" onClick={() => setEditing(true)}>
        Đổi ngày
      </button>
    </div>
  );

  function renderBody() {
    if (!criteria) {
      return (
        <div className="alert alert-warning mt-3" role="alert">
          {invalidMessage ?? "Ngày hoặc số khách chưa hợp lệ"}. Chọn lại ở trên rồi bấm Cập nhật giá.
        </div>
      );
    }
    if (error) return <ErrorState message={error} onRetry={onRetry} />;
    if (loading) {
      return (
        <div aria-busy="true" className={styles.roomList}>
          <p className={styles.notice} role="status">
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            {slow ? "Đang tải lâu hơn bình thường, vui lòng chờ thêm một chút…" : "Đang tìm giá phòng…"}
          </p>
          {[0, 1].map((i) => (
            <Skeleton key={i} height={170} radius={16} />
          ))}
        </div>
      );
    }
    if (groups.length === 0) {
      return (
        <EmptyState
          icon="calendar-x"
          title="Hết phòng cho ngày đã chọn"
          headingLevel={3}
          action={
            <button type="button" className="btn btn-outline-dark" onClick={() => setEditing(true)}>
              Đổi ngày
            </button>
          }
        >
          Khách sạn không còn phòng cho {stayLabel}. Thử ngày khác hoặc ít khách hơn mỗi phòng.
        </EmptyState>
      );
    }

    return (
      <>
        {/* Hàng tiêu đề chỉ để nhìn (desktop); trình đọc màn hình nghe từng khối phòng theo thứ tự */}
        <div className={styles.roomHead} aria-hidden="true">
          <span>Loại phòng</span>
          <span>Sức chứa</span>
          <span>Lựa chọn của bạn</span>
          <span>Giá cho {nights} đêm</span>
        </div>
        <ul className={styles.roomList}>
          {visible.map((group) => {
            const photo = group.room?.photos?.find((p) => p.mainPhoto) ?? group.room?.photos?.[0];
            const beds = bedSummary(group.room);
            return (
              <li key={group.roomId} className={styles.room}>
                <div className={styles.roomInfo}>
                  {photo && (
                    <div className={styles.roomPhoto}>
                      <SafeImage src={photo.url} alt="" fill sizes="96px" className={styles.cover} />
                    </div>
                  )}
                  <div>
                    <h3 className={styles.roomName}>
                      {group.room ? (
                        <button type="button" className="btn btn-link p-0 text-start" onClick={() => setRoomDetail(group.room!)}>
                          {group.name}
                        </button>
                      ) : (
                        group.name
                      )}
                    </h3>
                    {beds && (
                      <p className={styles.roomMeta}>
                        <i className="bi bi-moon" aria-hidden="true" /> {beds}
                      </p>
                    )}
                    {!!group.room?.roomSizeSquare && <p className={styles.roomMeta}>{group.room.roomSizeSquare} m²</p>}
                  </div>
                </div>
                <ul className={styles.options}>
                  {group.options.map((option, index) => (
                    <li key={option.offerId} className={styles.option}>
                      {/* Sức chứa chỉ ghi ở dòng đầu, hoặc khi khác dòng trên; ô vẫn giữ để thẳng cột */}
                      <p className={styles.capacity}>
                        {(index === 0 || option.maxOccupancy !== group.options[index - 1].maxOccupancy) && (
                          <>
                            <i className="bi bi-people" aria-hidden="true" /> {option.maxOccupancy} khách/phòng
                          </>
                        )}
                      </p>
                      <div className={styles.choice}>
                        <p>
                          <i className={`bi ${option.boardType === "RO" ? "bi-door-closed" : "bi-cup-hot"}`} aria-hidden="true" /> {option.boardLabel}
                        </p>
                        <CancelLabel option={option} />
                      </div>
                      <div className={styles.optionPrice}>
                        <strong>{formatPrice(option.price)}</strong>
                        <small>
                          {option.payAtHotel > 0
                            ? `Chưa gồm ${formatPrice(option.payAtHotel)} thuế, phí trả tại khách sạn`
                            : "Đã gồm thuế và phí"}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onBook(group, option)}
                        aria-label={`Đặt ${group.name}, ${option.boardLabel}, ${formatPrice(option.price)}`}
                      >
                        Đặt ngay
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        {groups.length > SHOW_ROOMS && (
          <button type="button" className="btn btn-outline-dark w-100 mt-3" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
            {showAll ? "Thu gọn" : `Xem thêm ${groups.length - SHOW_ROOMS} loại phòng`}
          </button>
        )}
        <p className={styles.footnote}>Giá cho cả kỳ nghỉ, mọi phòng. Hạn huỷ miễn phí tính theo giờ Việt Nam (GMT+7).</p>
      </>
    );
  }

  return (
    <section id={sectionId} aria-labelledby={`${id}-title`} className={`${styles.section} ${styles.anchor}`}>
      <h2 id={`${id}-title`} className={styles.sectionTitle}>
        Phòng trống
      </h2>
      {stayBar}
      {renderBody()}
      <RoomDetailModal room={roomDetail} onHide={() => setRoomDetail(null)} />
    </section>
  );
}
