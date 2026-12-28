"use client";

import { useId } from "react";
import Dropdown from "react-bootstrap/Dropdown";
import { MAX_ADULTS, MAX_CHILD_AGE, MAX_CHILDREN, MAX_ROOMS, type RoomDraft } from "@/schemas/search";
import Stepper from "./Stepper";
import styles from "./SearchBar.module.scss";

interface Props {
  rooms: RoomDraft[];
  onChange: (rooms: RoomDraft[]) => void;
  error?: string;
  errorId: string;
}

export function guestSummary(rooms: RoomDraft[]) {
  const adults = rooms.reduce((sum, r) => sum + r.adults, 0);
  const children = rooms.reduce((sum, r) => sum + r.children.length, 0);
  return `${adults} người lớn · ${children} trẻ em · ${rooms.length} phòng`;
}

const AGES = Array.from({ length: MAX_CHILD_AGE + 1 }, (_, i) => i);

// Chọn số phòng, người lớn, trẻ em từng phòng. Trẻ em bắt buộc chọn tuổi (giá phụ thuộc tuổi).
export default function GuestPicker({ rooms, onChange, error, errorId }: Props) {
  const id = useId();

  function updateRoom(index: number, room: RoomDraft) {
    onChange(rooms.map((r, i) => (i === index ? room : r)));
  }

  function setChildren(index: number, count: number) {
    const current = rooms[index].children;
    // Thêm bé mới thì tuổi để trống (null) để người dùng phải chọn
    const children = count > current.length ? [...current, null] : current.slice(0, count);
    updateRoom(index, { ...rooms[index], children });
  }

  return (
    <Dropdown className={`${styles.segment} ${styles.guests}`} autoClose="outside">
      <i className={`bi bi-person ${styles.segmentIcon}`} aria-hidden="true" />
      <Dropdown.Toggle
        as="button"
        type="button"
        className={styles.segmentToggle}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
      >
        <span className={styles.segmentLabel}>Khách và phòng</span>
        <span className={styles.segmentValue}>{guestSummary(rooms)}</span>
      </Dropdown.Toggle>

      <Dropdown.Menu className={`${styles.panel} ${styles.guestPanel}`}>
        {rooms.map((room, index) => {
          const context = `phòng ${index + 1}`;
          return (
            <fieldset key={index} className={styles.room}>
              <legend className="d-flex justify-content-between align-items-center w-100 fs-6 fw-bold mb-2">
                Phòng {index + 1}
                {index > 0 && (
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-danger p-0"
                    onClick={() => onChange(rooms.filter((_, i) => i !== index))}
                  >
                    Xoá phòng<span className="visually-hidden"> {index + 1}</span>
                  </button>
                )}
              </legend>
              <Stepper label="Người lớn" hint="Từ 18 tuổi" value={room.adults} min={1} max={MAX_ADULTS} context={context} onChange={(adults) => updateRoom(index, { ...room, adults })} />
              <Stepper label="Trẻ em" hint="0–17 tuổi" value={room.children.length} min={0} max={MAX_CHILDREN} context={context} onChange={(n) => setChildren(index, n)} />
              {room.children.length > 0 && (
                <div className="row g-2 mt-1">
                  {room.children.map((age, c) => (
                    <div key={c} className="col-6">
                      <label htmlFor={`${id}-${index}-${c}`} className="form-label small mb-1">
                        Tuổi bé {c + 1}
                      </label>
                      <select
                        id={`${id}-${index}-${c}`}
                        className={`form-select form-select-sm ${age === null && error ? "is-invalid" : ""}`}
                        value={age ?? ""}
                        onChange={(e) =>
                          updateRoom(index, { ...room, children: room.children.map((a, j) => (j === c ? Number(e.target.value) : a)) })
                        }
                      >
                        <option value="" disabled>
                          Chọn tuổi
                        </option>
                        {AGES.map((a) => (
                          <option key={a} value={a}>
                            {a === 0 ? "Dưới 1 tuổi" : `${a} tuổi`}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </fieldset>
          );
        })}

        {rooms.length < MAX_ROOMS && (
          <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => onChange([...rooms, { adults: 1, children: [] }])}>
            <i className="bi bi-plus me-1" aria-hidden="true" />
            Thêm phòng
          </button>
        )}
      </Dropdown.Menu>
    </Dropdown>
  );
}
