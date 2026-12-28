// Trang chủ tạm: thẻ "Trang chủ + Thanh tìm kiếm" sẽ thêm thanh tìm kiếm và các mục bên dưới
export default function HomePage() {
  return (
    <section className="container py-5">
      <h1 className="display-5 fw-bold mb-3" style={{ maxWidth: "14ch" }}>
        Tìm chỗ nghỉ cho chuyến đi tiếp theo
      </h1>
      <p className="lead text-body-secondary mb-0">
        Khách sạn khắp Việt Nam, giá thật cho cả kỳ nghỉ, đặt trong vài bước.
      </p>
    </section>
  );
}
