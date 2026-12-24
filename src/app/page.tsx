// Trang thử theme (thẻ "SCSS theme + Bootstrap").
// Thẻ "Trang chủ" sẽ thay toàn bộ nội dung này.
export default function Home() {
  return (
    <main className="container py-5">
      <h1 className="fw-bold mb-2">Thử theme Vivu Stay</h1>
      <p className="text-body-secondary mb-4">
        So với mục Hệ thống thiết kế trên trang Tổng quan UI/UX. <a href="#nut">Liên kết mẫu</a>
      </p>

      <section id="nut" className="mb-4">
        <h2 className="h5 fw-bold">Nút</h2>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" className="btn btn-dark">Đặt ngay</button>
          <button type="button" className="btn btn-primary">
            <i className="bi bi-search me-2" aria-hidden="true" />
            Tìm
          </button>
          <button type="button" className="btn btn-outline-dark">Xem chỗ trống</button>
          <button type="button" className="btn btn-outline-danger">Huỷ đơn</button>
        </div>
      </section>

      <div className="row g-4">
        <section className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5 card-title fw-bold">Deluxe Double, hướng biển</h2>
              <p className="text-body-secondary mb-2">2 khách · Bao gồm bữa sáng</p>
              <span className="badge rounded-pill text-bg-success">Đã xác nhận</span>
              <div className="text-end mt-3">
                <div className="small text-body-secondary">3 đêm, 2 khách</div>
                <div className="fs-4 fw-bold">4.200.000 ₫</div>
              </div>
            </div>
          </div>
        </section>

        <section className="col-md-6">
          <div className="card h-100">
            <div className="card-body">
              <h2 className="h5 card-title fw-bold">Ô nhập</h2>
              <div className="mb-3">
                <label htmlFor="name" className="form-label">Họ và tên</label>
                <input id="name" className="form-control" defaultValue="Nguyễn Minh Anh" />
              </div>
              <div>
                <label htmlFor="email" className="form-label">Email</label>
                <input
                  id="email"
                  type="email"
                  className="form-control is-invalid"
                  defaultValue="minhanh@"
                  aria-invalid="true"
                  aria-describedby="email-error"
                />
                <div id="email-error" className="invalid-feedback">Email chưa đúng định dạng</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
