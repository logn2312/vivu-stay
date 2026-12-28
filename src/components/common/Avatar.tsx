import Image from "next/image";
import styles from "./Avatar.module.scss";

// Có ảnh thì hiện ảnh, chưa có thì hiện chữ cái đầu của tên (tên tiếng Việt nằm cuối: "Nguyễn Minh An" → "A")
export default function Avatar({ name, src, size = 36 }: { name: string; src?: string; size?: number }) {
  const initial = name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase() ?? "?";
  return (
    <span className={styles.avatar} style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {src ? <Image src={src} alt="" width={size} height={size} unoptimized /> : initial}
    </span>
  );
}
