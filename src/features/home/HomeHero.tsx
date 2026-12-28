import SafeImage from "@/components/common/SafeImage";
import SearchBar from "@/components/search/SearchBar";
import styles from "./HomeHero.module.scss";

// Phần chữ và ảnh là Server Component: có sẵn trong HTML dựng lúc build (tốt cho SEO, hiện ngay).
// Chỉ thanh tìm kiếm chạy trên trình duyệt.
export default function HomeHero() {
  return (
    <section className={`container ${styles.hero}`} aria-labelledby="tieu-de-trang-chu">
      <div className={styles.grid}>
        <div>
          <h1 id="tieu-de-trang-chu" className={styles.title}>
            Tìm chỗ nghỉ cho chuyến đi tiếp theo
          </h1>
          <p className="lead text-body-secondary mb-0">Khách sạn khắp Việt Nam, giá thật cho cả kỳ nghỉ, đặt trong vài bước.</p>
        </div>
        <div className={styles.photo}>
          <SafeImage
            src="https://static.cupid.travel/hotels/550588218.jpg"
            alt="" // ảnh trang trí, nội dung chính đã nằm ở tiêu đề
            fill
            preload // ảnh lớn đầu trang (LCP): tải trước. Next 16 bỏ priority, thay bằng preload
            sizes="(min-width: 992px) 560px, 0px"
            className={styles.img}
          />
        </div>
      </div>
      <div className={styles.search}>
        <SearchBar />
      </div>
    </section>
  );
}
