import Logo from "./Logo";
import styles from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className="container d-flex flex-column flex-md-row justify-content-between gap-3">
        <div>
          <Logo light />
          <p className="mt-2 mb-0">Dự án cuối khoá Front-end · Cybersoft Bootcamp 96</p>
        </div>
        <div className="text-md-end">
          <p className="mb-1">Dữ liệu khách sạn từ LiteAPI (môi trường thử nghiệm), giá chỉ để minh hoạ.</p>
          <a href="https://github.com/logn2312/vivu-stay" target="_blank" rel="noreferrer">
            <i className="bi bi-github me-1" aria-hidden="true" />
            Mã nguồn trên GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
