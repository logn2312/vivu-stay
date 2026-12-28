import SafeImage from "@/components/common/SafeImage";
import styles from "./AuthShell.module.scss";

interface AuthShellProps {
  title: string;
  switchText: React.ReactNode; // dòng "Chưa có tài khoản? Đăng ký ngay"
  asideTitle: string;
  asideText: string;
  image: string;
  children: React.ReactNode;
}

// Bố cục chung của Đăng nhập và Đăng ký: ảnh bên trái (ẩn trên mobile), form bên phải
export default function AuthShell({ title, switchText, asideTitle, asideText, image, children }: AuthShellProps) {
  return (
    <div className="row g-4 align-items-stretch">
      <div className="col-lg-6 d-none d-lg-block">
        <div className={styles.aside}>
          <SafeImage src={image} alt="" fill sizes="(min-width: 1200px) 560px, 50vw" className={styles.photo} preload />
          <div className={styles.caption}>
            <h2 className="h4 fw-bold mb-1">{asideTitle}</h2>
            <p className="mb-0 text-body-secondary">{asideText}</p>
          </div>
        </div>
      </div>

      <div className="col-lg-6">
        <section className={styles.card} aria-labelledby="tieu-de-form">
          <h1 id="tieu-de-form" className="fw-bold mb-1">
            {title}
          </h1>
          <p className="text-body-secondary mb-4">{switchText}</p>
          {children}
        </section>
      </div>
    </div>
  );
}
