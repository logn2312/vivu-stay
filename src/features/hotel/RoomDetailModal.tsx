"use client";

import { useId, useState } from "react";
import Modal from "react-bootstrap/Modal";
import SafeImage from "@/components/common/SafeImage";
import { bedSummary } from "@/lib/rooms";
import type { Room } from "@/types/lite";
import PhotoViewer from "./PhotoViewer";
import styles from "./HotelDetail.module.scss";

interface RoomDetailModalProps {
  room: Room | null;
  onHide: () => void;
}

// Bấm tên phòng: ảnh, diện tích, giường, hướng nhìn, tiện nghi trong phòng (LiteAPI ghi tiếng Anh)
export default function RoomDetailModal({ room, onHide }: RoomDetailModalProps) {
  const id = useId();
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const photos = (room?.photos ?? []).map((p) => ({ url: p.hd_url || p.url }));

  return (
    <>
      {/* Đang xem ảnh toàn màn hình thì ẩn hộp thoại phòng, đóng ảnh thì hiện lại */}
      <Modal show={!!room && photoIndex === null} onHide={onHide} size="lg" scrollable centered aria-labelledby={`${id}-title`}>
        {room && (
          <>
            <Modal.Header closeButton closeLabel="Đóng">
              <Modal.Title id={`${id}-title`} as="h2" className="h5 fw-bold">
                {room.roomName}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              {photos.length > 0 && (
                <ul className={styles.roomPhotos}>
                  {photos.slice(0, 6).map((p, i) => (
                    <li key={p.url}>
                      <button type="button" onClick={() => setPhotoIndex(i)} aria-label={`Xem ảnh ${i + 1} trên ${photos.length}`}>
                        <SafeImage src={p.url} alt="" fill sizes="(min-width: 992px) 260px, 45vw" className={styles.cover} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <ul className={styles.roomFacts}>
                {room.roomSizeSquare > 0 && (
                  <li>
                    <i className="bi bi-arrows-angle-expand" aria-hidden="true" /> {room.roomSizeSquare} m²
                  </li>
                )}
                {bedSummary(room) && (
                  <li>
                    <i className="bi bi-moon" aria-hidden="true" /> {bedSummary(room)}
                  </li>
                )}
                <li>
                  <i className="bi bi-people" aria-hidden="true" /> Tối đa {room.maxOccupancy} khách
                  {room.maxChildren > 0 ? ` (đến ${room.maxChildren} trẻ em)` : ""}
                </li>
                {room.views?.map((v) => (
                  <li key={v.id} lang="en">
                    <i className="bi bi-image" aria-hidden="true" /> {v.view}
                  </li>
                ))}
              </ul>
              {room.description && (
                <p lang="en" className="mt-3">
                  {room.description}
                </p>
              )}
              {!!room.roomAmenities?.length && (
                <>
                  <h3 className="h6 fw-bold mt-3">Tiện nghi trong phòng</h3>
                  <ul lang="en" className={`${styles.facilities} ${styles.facilitiesAll}`}>
                    {room.roomAmenities.map((a) => (
                      <li key={a.amenitiesId}>
                        <i className="bi bi-check2" aria-hidden="true" />
                        {a.name}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </Modal.Body>
          </>
        )}
      </Modal>
      <PhotoViewer title={room?.roomName ?? ""} photos={photos} index={photoIndex} onIndexChange={setPhotoIndex} />
    </>
  );
}
