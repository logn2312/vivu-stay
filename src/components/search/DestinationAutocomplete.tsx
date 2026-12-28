"use client";

import { useId, useMemo, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { cityLabel, isKnownCity } from "@/lib/cityNames";
import { normalizeSearch } from "@/lib/text";
import { useGetDestinationsQuery } from "@/services/appApi";
import { useGetCitiesQuery } from "@/services/liteApi";
import styles from "./SearchBar.module.scss";

interface Option {
  city: string; // tên LiteAPI, gửi lên API
  label: string; // tên hiển thị, có dấu nếu biết
  featured: boolean; // điểm đến nổi bật
  key: string; // chuỗi đã bỏ dấu để so khớp
}

interface Props {
  value: string; // city đã chọn, "" nếu chưa chọn
  onChange: (city: string) => void;
  error?: string;
  errorId: string;
}

const MAX_OPTIONS = 8;

// Ô gợi ý điểm đến (combobox WAI-ARIA): gõ "da", "đà" hay "DA" đều ra Đà Nẵng, Đà Lạt...
// Danh sách 1.215 thành phố tải một lần rồi lọc ngay trên trình duyệt, không gọi API mỗi lần gõ.
export default function DestinationAutocomplete({ value, onChange, error, errorId }: Props) {
  const { data: cities = [] } = useGetCitiesQuery();
  const { data: destinations = [] } = useGetDestinationsQuery();
  const listId = useId();

  const [text, setText] = useState<string | null>(null); // null: đang hiện tên của value
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = useDebounce(text ?? "", 300);

  const options = useMemo<Option[]>(() => {
    const featured = destinations.map((d) => ({ city: d.cityName, label: d.displayName, featured: true }));
    const featuredSet = new Set(featured.map((o) => o.city));
    const others = cities
      .filter((c) => !featuredSet.has(c.city))
      .map((c) => ({ city: c.city, label: cityLabel(c.city), featured: false }));
    return [...featured, ...others].map((o) => ({ ...o, key: normalizeSearch(`${o.label} ${o.city}`) }));
  }, [cities, destinations]);

  const matches = useMemo(() => {
    const q = normalizeSearch(query);
    if (!q) return options.filter((o) => o.featured).slice(0, MAX_OPTIONS);
    // Xếp hạng: khớp đầu tên > khớp đầu một từ > chứa; cùng hạng thì điểm nổi bật, thành phố quen thuộc lên trước
    const rank = (o: Option) => (o.key.startsWith(q) ? 0 : o.key.includes(` ${q}`) ? 1 : 2) * 3 + (o.featured ? 0 : isKnownCity(o.city) ? 1 : 2);
    return options
      .filter((o) => o.key.includes(q))
      .sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label, "vi"))
      .slice(0, MAX_OPTIONS);
  }, [options, query]);

  const shownText = text ?? (value ? cityLabel(value, destinations) : "");
  const expanded = open && matches.length > 0;

  function choose(option: Option) {
    onChange(option.city);
    setText(null);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (matches.length ? (i + step + matches.length) % matches.length : 0));
    } else if (e.key === "Enter" && expanded) {
      e.preventDefault(); // chọn gợi ý, chưa gửi form
      choose(matches[active] ?? matches[0]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  // Rời ô mà chữ gõ trùng hẳn một gợi ý thì tự chọn, đỡ phải bấm
  function handleBlur() {
    setOpen(false);
    if (text === null) return;
    const exact = options.find((o) => normalizeSearch(o.label) === normalizeSearch(text) || normalizeSearch(o.city) === normalizeSearch(text));
    if (exact) choose(exact);
  }

  return (
    <div className={`${styles.segment} ${styles.destination}`}>
      <i className={`bi bi-geo-alt ${styles.segmentIcon}`} aria-hidden="true" />
      <div className={styles.segmentBody}>
        <label htmlFor={`${listId}-o`} className={styles.segmentLabel}>
          Điểm đến
        </label>
        <input
          id={`${listId}-o`}
          className={styles.segmentInput}
          placeholder="Bạn muốn đi đâu?"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded ? `${listId}-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          value={shownText}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
            if (value) onChange(""); // sửa chữ thì bỏ lựa chọn cũ, phải chọn lại từ gợi ý
          }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
      </div>

      <ul id={listId} role="listbox" aria-label="Gợi ý điểm đến" className={styles.options} hidden={!expanded}>
        {!normalizeSearch(query) && <li className={styles.optionsTitle} role="presentation">Điểm đến nổi bật</li>}
        {matches.map((o, i) => (
          <li
            key={o.city}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            className={i === active ? styles.optionActive : styles.option}
            onMouseDown={(e) => e.preventDefault()} // giữ focus ở ô nhập để onBlur không chạy trước onClick
            onClick={() => choose(o)}
            onMouseEnter={() => setActive(i)}
          >
            <i className={`bi ${o.featured ? "bi-star" : "bi-geo-alt"}`} aria-hidden="true" />
            <span>
              {o.label}
              {o.label !== o.city && <span className={styles.optionSub}>{o.city}</span>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
