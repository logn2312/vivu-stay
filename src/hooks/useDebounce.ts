import { useEffect, useState } from "react";

// Trả về giá trị chỉ sau khi `value` đứng yên `delay` ms: gõ liên tục thì chưa đổi
export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // gõ tiếp trước khi hết giờ thì huỷ lần hẹn cũ
  }, [value, delay]);

  return debounced;
}
