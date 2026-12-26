# VIVU STAY — Báo cáo phân tích & thiết kế

**Dự án cuối khoá Front-end — Cybersoft Bootcamp 96**
Website tìm kiếm và đặt phòng khách sạn trực tuyến

| Mục | Nội dung |
|---|---|
| Học viên thực hiện | ……………………………… |
| Đề tài | Website đặt phòng khách sạn theo mô hình các nền tảng đặt phòng trực tuyến (tham khảo trải nghiệm của Booking.com) |
| Tên sản phẩm | **Vivu Stay** (tên và nhận diện riêng, không dùng thương hiệu của nền tảng khác) |
| Nguồn dữ liệu | **LiteAPI** (API khách sạn thật, môi trường sandbox miễn phí) + **Mock API** tự xây dựng cho các chức năng LiteAPI không có |
| Phạm vi | Front-end: HTML, SCSS, Bootstrap, TypeScript, React, Next.js |
| Ngày lập | 23/12/2026 |
| Trạng thái | Bản thiết kế trước khi triển khai. Dữ liệu LiteAPI đã được kiểm tra bằng sandbox key (mục 18.2) |

---

## Mục lục

1. [Giới thiệu đề tài](#1-giới-thiệu-đề-tài)
2. [Đối chiếu yêu cầu đề bài](#2-đối-chiếu-yêu-cầu-đề-bài)
3. [Công nghệ sử dụng](#3-công-nghệ-sử-dụng)
4. [Nguồn dữ liệu](#4-nguồn-dữ-liệu)
5. [Đối tượng sử dụng và phân quyền](#5-đối-tượng-sử-dụng-và-phân-quyền)
6. [Sơ đồ màn hình](#6-sơ-đồ-màn-hình)
7. [Đặc tả chức năng](#7-đặc-tả-chức-năng)
8. [Đặc tả API](#8-đặc-tả-api)
9. [Kiến trúc ứng dụng](#9-kiến-trúc-ứng-dụng)
10. [Cấu trúc thư mục](#10-cấu-trúc-thư-mục)
11. [Quy tắc Clean code](#11-quy-tắc-clean-code)
12. [Thiết kế UI/UX](#12-thiết-kế-uiux)
13. [Responsive](#13-responsive)
14. [Tính năng mở rộng](#14-tính-năng-mở-rộng)
15. [Wireframe](#15-wireframe)
16. [Quản lý source code và công việc](#16-quản-lý-source-code-và-công-việc)
17. [Cài đặt và triển khai](#17-cài-đặt-và-triển-khai)
18. [Rủi ro, hạn chế và điểm cần xác minh](#18-rủi-ro-hạn-chế-và-điểm-cần-xác-minh)
19. [Kịch bản demo và checklist nộp bài](#19-kịch-bản-demo-và-checklist-nộp-bài)
20. [Phụ lục: câu hỏi thường gặp](#20-phụ-lục-câu-hỏi-thường-gặp)

---

## 1. Giới thiệu đề tài

### 1.1. Bài toán

Khi đi du lịch hoặc công tác, người dùng cần:

- Tìm khách sạn theo **điểm đến, ngày nhận/trả phòng, số phòng và số khách**.
- So sánh **giá, hạng sao, điểm đánh giá, tiện nghi, chính sách huỷ** giữa các khách sạn.
- Xem chi tiết khách sạn, chọn loại phòng, **đặt phòng** và nhận xác nhận.
- Quản lý chuyến đi: xem lại đơn, **huỷ đơn**, đánh giá sau khi đặt.

Phía vận hành cần **trang quản trị** để quản lý người dùng, đơn đặt phòng, đánh giá và nội dung trang chủ.

### 1.2. Mục tiêu

- Xây dựng website đặt phòng theo luồng chuẩn của các nền tảng đặt phòng: **Tìm kiếm → Lọc/Sắp xếp → Chi tiết khách sạn → Chọn phòng → Nhập thông tin → Xác nhận → Quản lý đơn**.
- Sử dụng **API khách sạn thật** (LiteAPI) cho dữ liệu khách sạn, giá phòng và đặt phòng.
- Giao diện chuẩn UI/UX, responsive trên iPhone và iPad.
- Mã nguồn sạch, có quản lý task, deploy online.

### 1.3. Lý do chọn đề tài

| Lý do | Giải thích |
|---|---|
| Nghiệp vụ thực tế, quen thuộc | Ai cũng từng đặt phòng online, hội đồng dễ đánh giá trải nghiệm |
| Dữ liệu thật | LiteAPI cung cấp dữ liệu khách sạn, giá và đặt phòng thật trong môi trường thử nghiệm, thay vì dữ liệu tự bịa |
| Nhiều bài toán Front-end | Tìm kiếm nhiều điều kiện, lọc và sắp xếp, luồng đặt phòng nhiều bước, xử lý giá thay đổi, chính sách huỷ, phân quyền |
| Không phụ thuộc TokenCybersoft | Tránh rủi ro token hết hạn trước buổi báo cáo |

> Đề tài này thay cho ba đề tài gợi ý của Cybersoft (eLearning, Fiverr, AirBnb) và đã/sẽ được giảng viên đồng ý.

### 1.4. Thương hiệu

Sản phẩm dùng tên **Vivu Stay** ("vi vu" là đi chơi, đi du lịch), logo và bảng màu riêng. Giao diện **tham khảo luồng trải nghiệm** của các nền tảng đặt phòng nhưng **không sao chép** logo, tên, hình ảnh hay bố cục nhận diện của bất kỳ thương hiệu nào.

---

## 2. Đối chiếu yêu cầu đề bài

### Phần 2 — Sản phẩm nộp

| Yêu cầu | Cách đáp ứng |
|---|---|
| Link GitHub chứa source code | Repository GitHub, nhánh `main` là bản ổn định (mục 16) |
| Link online (host free) | Deploy lên **Vercel** (mục 17) |
| Link YouTube quay demo | Video theo kịch bản ở mục 19 |

### Phần 3 — Tiêu chí đánh giá

| Tiêu chí | Cách đáp ứng | Mục |
|---|---|---|
| Wireframe đầy đủ màn hình (Balsamiq/Figma) | 18 màn hình, vẽ trên Figma | 15 |
| UI/UX: phối màu, font, bố cục | Bảng màu riêng, font Be Vietnam Pro, lưới Bootstrap | 12 |
| UI/UX: animation | Hover, skeleton loading, toast, chuyển bước đặt phòng | 12.4 |
| UI/UX: validation | React Hook Form + Zod, lỗi hiện ngay dưới ô nhập | 7.12 |
| UI/UX: search | Tìm theo điểm đến (gợi ý, gõ không dấu), lọc, sắp xếp, lưu trên URL | 7.2 |
| Responsive iPhone, iPad | Breakpoint Bootstrap, kiểm thử trên các kích thước thiết bị | 13 |
| Clean code | Quy ước đặt tên, chia thư mục, hàm nhỏ, ESLint, TypeScript strict | 10, 11 |
| Đầy đủ chức năng theo mô tả dự án, đặc tả API | Đặc tả đầy đủ 12 endpoint LiteAPI và 24 endpoint Mock API | 8 |
| Quản lý code bằng GitHub, chia task, Trello/Jira | GitHub Flow, Conventional Commits, Trello | 16 |
| Deploy Heroku/Vercel/Netlify | Vercel | 17 |
| Kiến thức mở rộng: kỹ thuật ngoài lộ trình | Next.js, TypeScript, Route Handler proxy, RTK Query, Zod, Mock API… | 3 |
| Kiến thức mở rộng: tính năng ngoài yêu cầu | Cảnh báo đổi giá, chính sách huỷ, bản đồ, yêu thích, dashboard… | 14 |

---

## 3. Công nghệ sử dụng

| Công nghệ | Vai trò | Lý do chọn | Mở rộng* |
|---|---|---|---|
| **Next.js 16** (App Router) | Framework React: định tuyến theo thư mục, layout lồng nhau, metadata SEO | Cấu trúc route rõ ràng; có **Route Handler** để giấu API key; deploy Vercel một bước | ✔ |
| **TypeScript** (strict) | Kiểu dữ liệu toàn bộ code | Response của LiteAPI rất nhiều trường lồng nhau, có kiểu sẽ tránh đọc sai trường | ✔ |
| **React 19** | Thư viện giao diện | Nền tảng của Next.js | |
| **SASS (SCSS)** | Biến, mixin, partial, CSS Modules | Tổ chức style theo component, dùng chung biến màu và breakpoint | |
| **Bootstrap 5** (biên dịch từ SCSS) | Lưới, tiện ích CSS | Ghi đè biến SASS để tạo **theme riêng** | ✔ |
| **React-Bootstrap** | Modal, Dropdown, Offcanvas, Accordion | Component React, không thao tác DOM thủ công | ✔ |
| **Bootstrap Icons** | Icon | Đồng bộ với Bootstrap | |
| **Redux Toolkit** | State toàn cục: đăng nhập, điều kiện tìm kiếm, đơn đang đặt | Đã học, code gọn | |
| **RTK Query** | Gọi API, cache, tự làm mới dữ liệu | Giảm số lần gọi LiteAPI (giới hạn 5 request/giây ở sandbox); bảng admin tự cập nhật sau khi sửa | ✔ |
| **Axios** | HTTP client, interceptor | Một nơi xử lý header, lỗi, chuyển hướng request sang Mock API | |
| **React Hook Form + Zod** | Form và validation | Khai báo luật một lần, dùng lại nhiều form, sinh kiểu TypeScript từ schema | ✔ |
| **Day.js** | Xử lý ngày | Tính số đêm, so sánh ngày, định dạng tiếng Việt | ✔ |
| **Leaflet + OpenStreetMap** | Bản đồ vị trí khách sạn | Miễn phí, không cần key | ✔ |
| **Sonner** | Toast thông báo | Thông báo nhất quán | ✔ |
| **ESLint** | Kiểm tra chất lượng code | Phát hiện biến thừa, lỗi hook | |
| **Vercel** | Hosting | Miễn phí, tự deploy khi push GitHub | |

\* Mở rộng so với các dự án trước của em (Capstone 2: React + Vite + Redux + Bootstrap, JavaScript).

---

## 4. Nguồn dữ liệu

### 4.1. Tổng quan

Ứng dụng dùng hai nguồn dữ liệu, chia theo chức năng:

| Nguồn | Phụ trách | Vì sao |
|---|---|---|
| **LiteAPI** (Nuitée) — API thật | Danh sách khách sạn, chi tiết khách sạn, ảnh, tiện nghi, đánh giá của khách, giá phòng, giữ giá (prebook), đặt phòng, xem và huỷ đơn | API khách sạn có môi trường sandbox miễn phí, đặt phòng ở sandbox là **giả lập, không trừ tiền** |
| **Mock API** — tự xây dựng | Tài khoản (đăng ký, đăng nhập, hồ sơ), phân quyền, đánh giá của người dùng Vivu Stay, danh sách yêu thích, liên kết đơn với tài khoản, điểm đến nổi bật | LiteAPI không có các chức năng này |

### 4.2. Vì sao chọn LiteAPI

Các phương án đã xem xét:

| Phương án | Kết quả |
|---|---|
| API AirBnb/Fiverr/eLearning của Cybersoft | Cần TokenCybersoft; không phải đề tài đã chọn |
| Amadeus Self-Service | Đã ngừng cung cấp gói miễn phí từ 17/07/2026 |
| Các API "Booking.com" trên RapidAPI | Không chính thức (thu thập dữ liệu từ trang khác), lượt gọi miễn phí rất ít |
| MockAPI.io | Gói miễn phí giới hạn số resource, không đủ cho đề tài |
| **LiteAPI** | **Chọn.** Đăng ký miễn phí, không cần thẻ tín dụng, có đủ luồng tìm → giữ giá → đặt → huỷ |

### 4.3. Vì sao cần proxy (Route Handler)

Tài liệu bảo mật của LiteAPI yêu cầu **không đặt API key trong code chạy trên trình duyệt**. Vì vậy:

- Trình duyệt gọi `/api/hotels/...` trên chính website Vivu Stay.
- Một **Route Handler** của Next.js chạy phía server, gắn header `X-API-Key` (đọc từ biến môi trường, không có trong mã nguồn), rồi chuyển tiếp request sang LiteAPI.
- Route Handler **chỉ chuyển tiếp** các đường dẫn trong danh sách cho phép, không chứa logic nghiệp vụ. Toàn bộ nghiệp vụ vẫn nằm ở Front-end.

### 4.4. Vì sao Mock API

LiteAPI không có tài khoản người dùng, đánh giá nội bộ, yêu thích hay quản trị nội dung. Thay vì dựng thêm một back-end (ngoài phạm vi Front-end), dự án xây **Mock API**:

- Chạy ngay trong trình duyệt, dữ liệu lưu ở `localStorage` như một database nhỏ.
- Có endpoint, mã lỗi và định dạng phản hồi **giống REST API thật**.
- Component gọi Mock API **giống hệt** gọi API thật. Khi có back-end thật (Supabase, Node.js…), chỉ cần thay tầng dữ liệu, **không sửa giao diện**.

---

## 5. Đối tượng sử dụng và phân quyền

| Vai trò | Mô tả | Quyền |
|---|---|---|
| **Khách (Guest)** | Chưa đăng nhập | Trang chủ, tìm kiếm, xem chi tiết khách sạn, giá phòng và đánh giá; đăng ký, đăng nhập |
| **Người dùng (USER)** | `role = "USER"` | Quyền của Khách + đặt phòng, xem/huỷ đơn của mình, viết đánh giá, yêu thích, sửa hồ sơ, đổi mật khẩu, đổi avatar |
| **Quản trị (ADMIN)** | `role = "ADMIN"` | Quyền của USER + trang `/admin`: dashboard, người dùng, đơn đặt phòng, đánh giá, điểm đến nổi bật |

**Bảo vệ route**

- `/checkout`, `/trips`, `/wishlist`, `/account`: cần đăng nhập. Chưa đăng nhập thì chuyển `/login`, đăng nhập xong **quay lại đúng trang**, giữ nguyên phòng đã chọn.
- `/admin/*`: cần `ADMIN`. USER bị chuyển về trang chủ kèm thông báo.
- Mock API cũng kiểm tra quyền: gọi endpoint admin bằng tài khoản USER sẽ nhận lỗi `403`.

---

## 6. Sơ đồ màn hình

```mermaid
flowchart TD
    Home["/ Trang chủ"] --> Search["/search Kết quả tìm kiếm"]
    Home --> Hotel["/hotels/:id Chi tiết khách sạn"]
    Search --> Hotel
    Hotel -->|Chọn phòng| Checkout["/checkout Nhập thông tin & xác nhận"]
    Checkout --> Confirm["/trips/:bookingId Xác nhận đặt phòng"]
    Home --> Login["/login"]
    Login --> Register["/register"]
    Home --> Trips["/trips Chuyến đi của tôi"]
    Trips --> Confirm
    Home --> Wishlist["/wishlist Yêu thích"]
    Home --> Account["/account Tài khoản"]
    Login -->|ADMIN| Admin["/admin Dashboard"]
    Admin --> AUsers["/admin/users"]
    Admin --> ABookings["/admin/bookings"]
    Admin --> AReviews["/admin/reviews"]
    Admin --> ADest["/admin/destinations"]
```

### Danh sách 18 màn hình

| # | Màn hình | Route | Quyền |
|---|---|---|---|
| 1 | Trang chủ | `/` | Tất cả |
| 2 | Kết quả tìm kiếm | `/search?city=&checkin=&checkout=&rooms=&adults=&children=` | Tất cả |
| 3 | Chi tiết khách sạn (ảnh, tiện nghi, phòng trống, đánh giá, chính sách, bản đồ) | `/hotels/[id]` | Tất cả |
| 4 | Đặt phòng — nhập thông tin khách | `/checkout?prebookId=` | USER |
| 5 | Đặt phòng — xác nhận & thanh toán | `/checkout` (bước 2) | USER |
| 6 | Đặt phòng thành công / Chi tiết đơn | `/trips/[bookingId]` | USER (chủ đơn), ADMIN |
| 7 | Chuyến đi của tôi | `/trips` | USER |
| 8 | Yêu thích | `/wishlist` | USER |
| 9 | Tài khoản — hồ sơ, đổi mật khẩu, avatar | `/account` | USER |
| 10 | Đăng nhập | `/login` | Khách |
| 11 | Đăng ký | `/register` | Khách |
| 12 | Admin — Dashboard | `/admin` | ADMIN |
| 13 | Admin — Người dùng | `/admin/users` | ADMIN |
| 14 | Admin — Đơn đặt phòng | `/admin/bookings` | ADMIN |
| 15 | Admin — Đánh giá | `/admin/reviews` | ADMIN |
| 16 | Admin — Điểm đến nổi bật | `/admin/destinations` | ADMIN |
| 17 | Trang 404 | (không tồn tại) | Tất cả |
| 18 | Trang lỗi chung (mất kết nối, API lỗi) | (khi có lỗi) | Tất cả |

---

## 7. Đặc tả chức năng

### 7.1. Trang chủ `/`

| Khu vực | Chức năng |
|---|---|
| Header | Logo, nút Đăng nhập/Đăng ký. Đã đăng nhập: avatar + menu (Chuyến đi, Yêu thích, Tài khoản, Quản trị nếu ADMIN, Đăng xuất). Mobile: Offcanvas |
| Thanh tìm kiếm | **Điểm đến** (gợi ý thành phố khi gõ), **ngày nhận/trả phòng**, **số phòng, người lớn, trẻ em** (kèm tuổi từng trẻ), nút Tìm |
| Điểm đến nổi bật | Thẻ thành phố do admin cấu hình (Mock API): ảnh, tên, số khách sạn. Bấm vào để tìm theo thành phố đó |
| Khách sạn được đánh giá cao | Lấy từ LiteAPI theo điểm đánh giá |
| Đã xem gần đây | Các khách sạn người dùng vừa xem (lưu trên trình duyệt) |

### 7.2. Kết quả tìm kiếm `/search`

- Mọi điều kiện nằm trên **URL**, nên có thể chia sẻ link và tải lại trang mà không mất kết quả.
- Dữ liệu: `POST /hotels/rates` của LiteAPI theo thành phố, ngày và số khách, kèm thông tin khách sạn.
- **Bộ lọc** (desktop: cột trái; iPhone/iPad: Offcanvas):
  - Khoảng giá (theo tổng giá cho cả kỳ nghỉ)
  - Hạng sao (1–5)
  - Điểm đánh giá tối thiểu
  - Tiện nghi (Wifi, hồ bơi, đỗ xe, phòng gym…)
  - Bữa ăn (chỉ phòng, có bữa sáng…)
  - **Chỉ hiện phòng huỷ miễn phí**
- **Sắp xếp**: Phù hợp nhất, Giá thấp → cao, Giá cao → thấp, Điểm đánh giá, Hạng sao.
- Mỗi kết quả: ảnh, tên, hạng sao, địa chỉ, điểm và số lượt đánh giá, giá thấp nhất cho **số đêm đã chọn**, nhãn "Huỷ miễn phí" nếu có, nút tim yêu thích.
- **Xem dạng bản đồ** (Leaflet): ghim từng khách sạn kèm giá.
- Phân trang, skeleton khi tải, thông báo khi không có kết quả (kèm nút xoá bộ lọc), thông báo lỗi kèm nút thử lại.

### 7.3. Chi tiết khách sạn `/hotels/[id]`

| Khu vực | Nguồn | Chức năng |
|---|---|---|
| Thư viện ảnh | LiteAPI `GET /data/hotel` | Ảnh lớn + lưới ảnh nhỏ; bấm để xem toàn màn hình |
| Tổng quan | LiteAPI | Tên, hạng sao, địa chỉ, điểm đánh giá, mô tả, giờ nhận/trả phòng |
| Tiện nghi | LiteAPI | Danh sách tiện nghi kèm icon |
| **Phòng trống** | LiteAPI `POST /hotels/rates` | Bảng loại phòng: tên, sức chứa, giường, bữa ăn, **chính sách huỷ** (huỷ miễn phí trước ngày nào), giá tổng. Chọn phòng → "Đặt ngay" |
| Đánh giá | LiteAPI `GET /data/reviews` + Mock API | Đánh giá của khách thực tế (LiteAPI) và của người dùng Vivu Stay; điểm trung bình; ưu/nhược điểm |
| Chính sách | LiteAPI | Chính sách khách sạn, thông tin quan trọng |
| Bản đồ | Leaflet | Vị trí theo toạ độ |
| Yêu thích | Mock API | Nút tim |

### 7.4. Luồng đặt phòng

```mermaid
sequenceDiagram
    actor U as Người dùng
    participant FE as Vivu Stay (trình duyệt)
    participant P as Route Handler (proxy)
    participant L as LiteAPI
    participant M as Mock API

    U->>FE: Chọn phòng, bấm "Đặt ngay"
    FE->>FE: Chưa đăng nhập → /login → quay lại
    FE->>P: POST /rates/prebook { offerId }
    P->>L: + X-API-Key
    L-->>FE: prebookId, giá cuối cùng, chính sách huỷ
    FE->>FE: Giá hoặc chính sách thay đổi → hiện cảnh báo
    U->>FE: Nhập thông tin khách, bấm "Xác nhận đặt"
    FE->>P: POST /rates/book { prebookId, holder, guests, payment }
    P->>L: + X-API-Key
    L-->>FE: bookingId, status CONFIRMED
    FE->>M: POST /my-bookings { bookingId, hotelId, ... }
    FE-->>U: Trang xác nhận đặt phòng
```

**Các bước người dùng thấy** (thanh tiến trình ở đầu trang):

1. **Chọn phòng** (trang chi tiết khách sạn).
2. **Nhập thông tin**: thông tin người đặt (tự điền từ hồ sơ), tên khách từng phòng, yêu cầu đặc biệt.
3. **Xác nhận**: tóm tắt khách sạn, ngày, phòng, chính sách huỷ, tổng tiền → "Xác nhận đặt phòng".
4. **Hoàn tất**: mã đặt phòng, thông tin chi tiết, nút "Xem chuyến đi".

**Xử lý nghiệp vụ**

- Bước giữ giá (prebook) trả về giá cuối cùng. Nếu **giá thay đổi** hoặc **chính sách huỷ / bữa ăn thay đổi** so với lúc tìm kiếm, hệ thống hiện cảnh báo để người dùng đồng ý trước khi đặt.
- Gửi kèm **mã tham chiếu duy nhất** (`clientReference`) để bấm "Xác nhận" hai lần không tạo hai đơn.
- Thanh toán: môi trường sandbox dùng phương thức `ACC_CREDIT_CARD`, **giả lập đặt phòng, không trừ tiền**. Giao diện ghi rõ "Môi trường thử nghiệm — không phát sinh thanh toán thật".

### 7.5. Chuyến đi của tôi `/trips`

- Tab **Sắp tới / Đã hoàn thành / Đã huỷ** (phân loại theo ngày và trạng thái).
- Mỗi đơn: ảnh, tên khách sạn, ngày, số phòng/khách, tổng tiền, trạng thái.
- Danh sách mã đơn lấy từ Mock API (liên kết đơn ↔ tài khoản); chi tiết từng đơn lấy từ LiteAPI `GET /bookings/{bookingId}`.

### 7.6. Chi tiết đơn `/trips/[bookingId]`

- Mã đặt phòng, khách sạn, ngày, phòng, bữa ăn, khách, giá, **hạn huỷ miễn phí**.
- **Huỷ đơn** (chỉ đơn sắp tới): hộp thoại hiện **phí huỷ dự kiến** theo chính sách → xác nhận → `PUT /bookings/{bookingId}`. Kết quả: "Đã huỷ" hoặc "Đã huỷ có tính phí", kèm số tiền hoàn.
- **Sửa thông tin khách** (tên, email, số điện thoại) qua `PUT /bookings/{bookingId}/amend`.
- **Viết đánh giá** cho khách sạn của đơn này.

### 7.7. Yêu thích `/wishlist`

Danh sách khách sạn đã bấm tim, lưu theo tài khoản (Mock API). Bấm vào để xem chi tiết, hoặc bỏ yêu thích.

### 7.8. Tài khoản `/account`

- Hồ sơ: họ tên, số điện thoại, ngày sinh, quốc tịch (dùng làm `guestNationality` khi tìm giá).
- Đổi ảnh đại diện (xem trước, nén ảnh trước khi lưu).
- Đổi mật khẩu (nhập mật khẩu hiện tại).

### 7.9. Đăng nhập / Đăng ký

- Đăng nhập: email, mật khẩu, hiện/ẩn mật khẩu. Thành công thì quay lại trang trước đó (ADMIN vào `/admin`).
- Đăng ký: họ tên, email, mật khẩu, xác nhận mật khẩu, số điện thoại. Email trùng báo lỗi ngay tại ô email.
- Có sẵn **tài khoản demo** (USER và ADMIN) hiển thị ở trang đăng nhập để hội đồng thử nhanh.

### 7.10. Trang quản trị `/admin`

Bố cục: sidebar (mobile: Offcanvas) + nội dung. Mỗi trang quản lý gồm **tìm kiếm, bộ lọc, bảng dữ liệu, phân trang, form trong Modal, hộp thoại xác nhận, toast**. Trên mobile, bảng chuyển thành dạng thẻ.

| Trang | Chức năng | Nguồn |
|---|---|---|
| Dashboard | Tổng người dùng, tổng đơn, đơn huỷ, doanh thu giả lập; biểu đồ đơn theo ngày; đơn gần nhất | Mock API + LiteAPI `GET /bookings` |
| Người dùng | Tìm, phân trang, thêm, sửa, **khoá/mở khoá**, xoá, đổi vai trò | Mock API |
| Đơn đặt phòng | Danh sách mọi đơn, lọc theo trạng thái và ngày, xem chi tiết, huỷ đơn | LiteAPI |
| Đánh giá | Danh sách đánh giá của người dùng Vivu Stay, **ẩn/hiện**, xoá | Mock API |
| Điểm đến nổi bật | Thêm/sửa/xoá/sắp xếp thành phố hiển thị ở trang chủ (tên, mã quốc gia, ảnh, mô tả) | Mock API |

### 7.11. Đánh giá của người dùng

- Chỉ người **đã có đơn đặt phòng thành công** tại khách sạn mới được đánh giá, mỗi đơn một lần.
- Chấm **1–10 điểm**, tiêu đề, điểm hài lòng, điểm chưa hài lòng.
- Đánh giá bị admin ẩn thì không hiện ở trang khách sạn.

### 7.12. Luật validation

| Form | Trường | Luật |
|---|---|---|
| Tìm kiếm | Điểm đến | Bắt buộc, chọn từ danh sách gợi ý |
| | Ngày nhận | Từ hôm nay trở đi |
| | Ngày trả | Sau ngày nhận, tối đa 30 đêm |
| | Số phòng | 1–5 |
| | Người lớn / phòng | 1–6 |
| | Trẻ em | 0–4 mỗi phòng, **bắt buộc nhập tuổi** (0–17) |
| Đăng nhập | Email, mật khẩu | Bắt buộc, email đúng định dạng |
| Đăng ký / Hồ sơ | Họ tên | 2–50 ký tự, chỉ chữ cái và khoảng trắng |
| | Email | Đúng định dạng, chưa tồn tại |
| | Mật khẩu | 8–32 ký tự, có chữ hoa, chữ thường và số |
| | Xác nhận mật khẩu | Trùng mật khẩu |
| | Số điện thoại | `0` hoặc `+84` + 9 chữ số |
| Đặt phòng | Họ, tên người đặt và khách | Bắt buộc, 1–50 ký tự, chữ cái (khuyến nghị không dấu như trên giấy tờ) |
| | Email, số điện thoại người đặt | Bắt buộc, đúng định dạng |
| | Yêu cầu đặc biệt | Tối đa 500 ký tự |
| | Đồng ý điều khoản | Bắt buộc tích |
| Đánh giá | Điểm | Bắt buộc, 1–10 |
| | Tiêu đề | 5–100 ký tự |
| | Hài lòng / chưa hài lòng | Ít nhất một ô, mỗi ô tối đa 500 ký tự |
| Admin — Điểm đến | Tên thành phố, mã quốc gia | Bắt buộc; mã quốc gia 2 chữ cái (VN) |
| Ảnh tải lên | File | JPG/PNG/WEBP, tối đa 2 MB |

Hiển thị: lỗi xuất hiện **ngay dưới ô nhập** khi rời ô hoặc khi gửi; ô lỗi viền đỏ; nút gửi có trạng thái đang xử lý và chặn bấm hai lần.

---

## 8. Đặc tả API

### 8.1. LiteAPI

| Mục | Giá trị |
|---|---|
| Tài liệu | `https://docs.liteapi.travel` (chuyển hướng sang `docs.nuitee.com`) |
| Host dữ liệu & tìm giá | `https://api.liteapi.travel/v3.0` |
| Host đặt phòng & quản lý đơn | `https://book.liteapi.travel/v3.0` |
| Xác thực | Header `X-API-Key`. Key sandbox bắt đầu bằng `sand_` |
| Giới hạn sandbox | 5 request/giây; vượt quá trả `429`, cần thử lại sau |
| Chi phí | Đăng ký miễn phí; luồng tìm giá → giữ giá → đặt phòng miễn phí trong điều khoản sử dụng |
| Định dạng lỗi | `{ "error": { "code": 4000, "message": "..." } }` |

**Các endpoint sử dụng (12)**

| # | Method & Endpoint | Mục đích | Dùng ở |
|---|---|---|---|
| 1 | `GET /data/cities?countryCode=` | Danh sách thành phố | Gợi ý điểm đến; admin chọn thành phố nổi bật |
| 2 | `GET /data/hotels` | Danh sách khách sạn (lọc theo thành phố, hạng sao, điểm, tiện nghi) | Trang chủ — khách sạn đánh giá cao; Yêu thích |
| 3 | `GET /data/hotel?hotelId=` | Chi tiết khách sạn: mô tả, ảnh, tiện nghi, phòng, chính sách, toạ độ | Chi tiết khách sạn |
| 4 | `GET /data/reviews?hotelId=` | Đánh giá của khách | Chi tiết khách sạn |
| 5 | `GET /data/facilities` | Danh mục tiện nghi | Bộ lọc tiện nghi |
| 6 | `POST /hotels/rates` | Tìm giá phòng theo ngày, số khách, thành phố hoặc danh sách khách sạn | Kết quả tìm kiếm; bảng phòng trống |
| 7 | `POST /rates/prebook` | Giữ giá, xác nhận giá cuối cùng | Bước nhập thông tin |
| 8 | `POST /rates/book` | Tạo đơn đặt phòng | Bước xác nhận |
| 9 | `GET /bookings/{bookingId}` | Chi tiết đơn | Chuyến đi; chi tiết đơn |
| 10 | `GET /bookings` | Danh sách đơn (lọc ngày, trạng thái) | Admin — Đơn đặt phòng; Dashboard |
| 11 | `PUT /bookings/{bookingId}` | Huỷ đơn | Chi tiết đơn; Admin |
| 12 | `PUT /bookings/{bookingId}/amend` | Sửa tên/email/điện thoại khách | Chi tiết đơn |

**Các trường dữ liệu chính**

| Đối tượng | Trường sử dụng |
|---|---|
| Khách sạn (danh sách) | `id, name, address, city, country, latitude, longitude, stars, rating, reviewCount, main_photo, thumbnail, facilityIds` |
| Khách sạn (chi tiết) | `hotelDescription, hotelImages[] (url, urlHd, caption), facilities[], rooms[] (roomName, maxOccupancy, bedTypes, photos), policies, checkinCheckoutTimes, location` |
| Đánh giá | `averageScore, name, country, date, headline, pros, cons` |
| Giá phòng | `roomTypes[] → offerId, name, offerRetailRate; rates[] → boardName, maxOccupancy, retailRate.total, cancellationPolicies (refundableTag RFN/NRFN, cancelPolicyInfos)` |
| Giữ giá | `prebookId, price, currency, priceDifferencePercent, cancellationChanged, boardChanged` |
| Đơn đặt phòng | `bookingId, status (CONFIRMED/CANCELLED), checkin, checkout, price, currency, hotel, bookedRooms[], holder, cancellationPolicies, createdAt` |
| Kết quả huỷ | `status (CANCELLED / CANCELLED_WITH_CHARGES), cancellation_fee, refund_amount` |

### 8.2. Route Handler (proxy)

| Mục | Mô tả |
|---|---|
| Đường dẫn | `/api/lite/[...path]` (ví dụ `/api/lite/data/hotel?hotelId=lp123`) |
| Việc làm | Kiểm tra đường dẫn thuộc danh sách cho phép → chọn host (`api` hay `book`) → gắn `X-API-Key` → chuyển tiếp → trả nguyên phản hồi |
| Biến môi trường | `LITEAPI_KEY` (không có tiền tố `NEXT_PUBLIC_`, nên **không bao giờ** xuất hiện trong code trình duyệt) |
| Cache | Dữ liệu tĩnh của khách sạn (`/data/*`) được cache vài giờ để giảm số lần gọi; giá phòng và đơn đặt **không cache** |
| Từ chối | Đường dẫn ngoài danh sách cho phép trả về `404` |

### 8.3. Mock API

**Quy ước**

| Mục | Giá trị |
|---|---|
| Base URL (ảo) | `/mock-api` (Axios adapter xử lý ngay trong trình duyệt, không gửi ra mạng) |
| Xác thực | Header `Authorization: Bearer <accessToken>` (token nhận khi đăng nhập, hạn 7 ngày) |
| Phản hồi thành công | `{ "statusCode": 200, "message": "...", "content": ... }` |
| Phản hồi lỗi | `{ "statusCode": 4xx, "message": "...", "content": null }` |
| Phân trang | `content: { items: [], page, pageSize, total }` |
| Độ trễ giả lập | 300–600 ms |
| Lưu trữ | `localStorage`, mỗi bảng một khoá |

**Danh sách endpoint (24)**

| Nhóm | Method & Endpoint | Quyền | Mô tả |
|---|---|---|---|
| Auth | `POST /auth/register` | Khách | Đăng ký |
| | `POST /auth/login` | Khách | Đăng nhập, trả `accessToken` + `user` |
| | `POST /auth/logout` | USER | Huỷ phiên |
| | `GET /auth/me` | USER | Thông tin tài khoản hiện tại |
| Tài khoản | `PUT /me` | USER | Sửa hồ sơ |
| | `PUT /me/password` | USER | Đổi mật khẩu (kiểm tra mật khẩu cũ) |
| | `POST /me/avatar` | USER | Đổi ảnh đại diện |
| Người dùng | `GET /users?page=&pageSize=&keyword=&role=` | ADMIN | Danh sách, tìm kiếm, phân trang |
| | `POST /users` | ADMIN | Thêm người dùng |
| | `PUT /users/:id` | ADMIN | Sửa, đổi vai trò |
| | `PATCH /users/:id/status` | ADMIN | Khoá / mở khoá |
| | `DELETE /users/:id` | ADMIN | Xoá |
| Đánh giá | `GET /reviews?hotelId=` | Tất cả | Đánh giá đang hiển thị của một khách sạn |
| | `GET /reviews/admin?page=&keyword=&status=` | ADMIN | Mọi đánh giá |
| | `POST /reviews` | USER | Viết đánh giá (kiểm tra đã đặt phòng) |
| | `PUT /reviews/:id` | Chủ đánh giá | Sửa |
| | `PATCH /reviews/:id/visibility` | ADMIN | Ẩn/hiện |
| | `DELETE /reviews/:id` | Chủ đánh giá, ADMIN | Xoá |
| Yêu thích | `GET /wishlist` | USER | Danh sách mã khách sạn |
| | `POST /wishlist` | USER | Thêm `{ hotelId }` |
| | `DELETE /wishlist/:hotelId` | USER | Bỏ |
| Đơn của tôi | `GET /my-bookings` / `POST /my-bookings` | USER | Đọc / lưu liên kết đơn LiteAPI ↔ tài khoản |
| Điểm đến | `GET /destinations` | Tất cả | Điểm đến nổi bật |
| | `POST` / `PUT /:id` / `DELETE /:id` `/destinations` | ADMIN | Thêm / sửa / xoá |

**Mã lỗi**

| Mã | Khi nào |
|---|---|
| `400` | Dữ liệu không hợp lệ |
| `401` | Chưa đăng nhập, token sai hoặc hết hạn |
| `403` | Không đủ quyền, tài khoản bị khoá, chưa đặt phòng mà đánh giá |
| `404` | Không tìm thấy |
| `409` | Email đã tồn tại, đã đánh giá đơn này |

**Bảng dữ liệu**

```mermaid
erDiagram
    USERS ||--o{ SESSIONS : "có"
    USERS ||--o{ BOOKING_LINKS : "sở hữu"
    USERS ||--o{ REVIEWS : "viết"
    USERS ||--o{ WISHLISTS : "lưu"
    USERS {
        string id
        string fullName
        string email
        string passwordHash
        string phone
        string nationality
        string avatar
        string role
        string status
        string createdAt
    }
    SESSIONS {
        string token
        string userId
        string expiresAt
    }
    BOOKING_LINKS {
        string bookingId "mã đơn LiteAPI"
        string userId
        string hotelId
        string hotelName
        string checkin
        string checkout
        string createdAt
    }
    REVIEWS {
        string id
        string userId
        string hotelId
        string bookingId
        int score
        string headline
        string pros
        string cons
        boolean hidden
        string createdAt
    }
    WISHLISTS {
        string userId
        string hotelId
        string createdAt
    }
    DESTINATIONS {
        string id
        string cityName "tên chuẩn LiteAPI, không dấu"
        string displayName "tên hiển thị có dấu"
        string countryCode
        string image
        string description
        int order
    }
```

`hotelId` và `bookingId` là **mã của LiteAPI**. Đây là điểm nối giữa hai nguồn dữ liệu.

**Bảo mật mô phỏng trong Mock API**

- Mật khẩu được **băm SHA-256** (Web Crypto API) trước khi lưu, không lưu dạng chữ thường.
- Token phiên là chuỗi ngẫu nhiên (`crypto.randomUUID()`), có hạn dùng.
- Mỗi endpoint kiểm tra token và vai trò trước khi xử lý.

---

## 9. Kiến trúc ứng dụng

### 9.1. Sơ đồ tầng

```mermaid
flowchart TB
    subgraph Browser["Trình duyệt"]
        Pages["app/ — Route, layout, metadata"]
        Features["features/ — Màn hình nghiệp vụ"]
        Components["components/ — Component dùng chung"]
        Store["Redux Toolkit + RTK Query"]
        Http["services/http — Axios + interceptor"]
        Mock["services/mock — Mock API"]
        LS[("localStorage")]
    end
    subgraph Server["Next.js server (Vercel)"]
        Proxy["Route Handler /api/lite — gắn X-API-Key"]
    end
    Lite[("LiteAPI")]

    Pages --> Features --> Components
    Features --> Store --> Http
    Http -->|tài khoản, đánh giá, yêu thích| Mock --> LS
    Http -->|khách sạn, giá, đặt phòng| Proxy --> Lite
```

**Nguyên tắc**

- Component **không gọi Axios trực tiếp**. Mọi dữ liệu đi qua RTK Query.
- RTK Query có hai "API slice": `liteApi` (qua proxy) và `appApi` (Mock API). Component không cần biết dữ liệu đến từ đâu.
- Đổi nguồn dữ liệu (ví dụ thay Mock API bằng back-end thật) chỉ sửa tầng `services/`.

### 9.2. Xử lý lỗi tập trung

Interceptor chuyển mọi lỗi về một dạng `{ status, message }` với thông điệp tiếng Việt:

| Lỗi | Xử lý |
|---|---|
| `401` từ Mock API | Đăng xuất, chuyển `/login` |
| `429` từ LiteAPI | Tự thử lại sau một khoảng chờ tăng dần (tối đa 3 lần) |
| Hết thời gian chờ tìm giá | "Đang tải lâu hơn bình thường" + nút thử lại |
| Mất mạng | "Không kết nối được máy chủ" + nút thử lại |
| Giá thay đổi khi giữ giá | Hộp thoại so sánh giá cũ/mới |

### 9.3. Chiến lược render (Next.js)

| Thành phần | Cách render | Lý do |
|---|---|---|
| `page.tsx` | Server Component, khai báo `metadata` | Tiêu đề, mô tả riêng cho từng trang (SEO, chia sẻ link) |
| Layout, footer, khung header | Prerender sẵn | Trang hiện khung ngay |
| Màn hình nghiệp vụ | Client Component trong `<Suspense>`, chỉ render trên trình duyệt | Phiên đăng nhập và Mock API nằm ở `localStorage`; tránh lệch HTML giữa server và trình duyệt |
| Trạng thái chờ | Skeleton có hình dạng giống nội dung thật | Không bị nhảy bố cục |

### 9.4. Giảm số lần gọi LiteAPI

- RTK Query cache theo tham số: quay lại trang đã xem không gọi lại API.
- Ô gợi ý điểm đến có **debounce 300 ms**.
- Dữ liệu tĩnh khách sạn được cache ở Route Handler.
- Danh sách thành phố Việt Nam chỉ tải một lần.

---

## 10. Cấu trúc thư mục

```
vivu-stay/
├── docs/                          # Tài liệu báo cáo
├── public/                        # Logo, ảnh mặc định, favicon
├── src/
│   ├── app/                       # ROUTING
│   │   ├── layout.tsx             # Layout gốc: font, Provider, Toaster
│   │   ├── not-found.tsx · error.tsx
│   │   ├── api/lite/[...path]/route.ts   # Proxy LiteAPI (server)
│   │   ├── (site)/                # Nhóm trang có Header + Footer
│   │   │   ├── page.tsx           # /
│   │   │   ├── search/ · hotels/[id]/ · checkout/
│   │   │   ├── trips/ · trips/[bookingId]/
│   │   │   └── wishlist/ · account/
│   │   ├── (auth)/login/ · (auth)/register/
│   │   └── admin/                 # Layout sidebar
│   │       ├── page.tsx           # Dashboard
│   │       └── users/ · bookings/ · reviews/ · destinations/
│   ├── features/                  # MÀN HÌNH theo nghiệp vụ
│   │   ├── home/ · search/ · hotel/ · checkout/ · trips/
│   │   ├── wishlist/ · account/ · auth/ · admin/
│   ├── components/                # COMPONENT DÙNG CHUNG
│   │   ├── layout/                # Header, Footer, UserMenu, AdminSidebar
│   │   ├── common/                # SafeImage, Pagination, ConfirmDialog, EmptyState, Skeleton, FormField, ScoreBadge, StarRating
│   │   ├── hotel/                 # HotelCard, FacilityList, CancellationBadge, WishlistButton, HotelMap
│   │   └── search/                # SearchBar, DestinationAutocomplete, GuestPicker, DateRangeField
│   ├── store/                     # Redux store, hooks có kiểu, authSlice, searchSlice, checkoutSlice
│   ├── services/
│   │   ├── http.ts                # Axios instance + interceptor
│   │   ├── liteApi.ts             # RTK Query: endpoint LiteAPI
│   │   ├── appApi.ts              # RTK Query: endpoint Mock API
│   │   └── mock/                  # adapter.ts, router.ts, db.ts, seed.json, handlers/
│   ├── hooks/                     # useRequireAuth, useDebounce, useSearchParamsState
│   ├── lib/                       # Hàm thuần: format tiền/ngày, tính số đêm, bỏ dấu, chính sách huỷ
│   ├── schemas/                   # Schema Zod
│   ├── types/                     # Interface: LiteAPI, Mock API
│   └── styles/                    # _variables, _mixins, _bootstrap, globals.scss
├── .env.example
├── next.config.ts · tsconfig.json · eslint.config.mjs
└── README.md
```

**Nguyên tắc**

- `app/` chỉ định tuyến và metadata; nghiệp vụ nằm ở `features/`.
- Component chỉ dùng trong một màn hình thì đặt cạnh màn hình đó; dùng từ hai nơi trở lên mới đưa vào `components/`.
- `lib/` là hàm thuần, không phụ thuộc React.
- Style component dùng **CSS Module** (`HotelCard.module.scss`) đặt cạnh component.

---

## 11. Quy tắc Clean code

| Quy tắc | Áp dụng |
|---|---|
| Biến, hàm: camelCase | `totalPrice`, `calculateNights()`, `getFreeCancellationDeadline()` |
| Component, interface, type: PascalCase | `HotelCard`, `CheckoutForm`, `interface Hotel`, `type BookingStatus` |
| Hằng số: UPPER_SNAKE_CASE | `MAX_NIGHTS`, `PAGE_SIZE`, `ALLOWED_PROXY_PATHS` |
| Hook bắt đầu bằng `use` | `useRequireAuth`, `useDebounce` |
| Tên file | Component `HotelCard.tsx`; hàm `format.ts`; style `HotelCard.module.scss` |
| Chia chuẩn thư mục | Mục 10 |
| Hàm nhỏ, một việc, ít tham số | `calculateNights(checkin, checkout)`, `isFreeCancellation(policy, now)`, `toOccupancies(rooms)`. Hàm cần nhiều tham số nhận một object có kiểu |
| Code dài thì tách | Trang khách sạn tách thành `HotelGallery`, `HotelOverview`, `FacilityList`, `RoomRateTable`, `ReviewSection`, `HotelMap` |
| Comment | Chỉ cho logic phức tạp (ví dụ: chọn chính sách huỷ áp dụng theo thời điểm, chọn host proxy). Không comment điều hiển nhiên, không comment khi đóng thẻ, không để code chết |
| Không biến/tham số thừa | ESLint `no-unused-vars`, TypeScript `strict` |
| Không lặp code | `FormField`, `Pagination`, `ConfirmDialog`, `AdminToolbar` dùng chung; một Axios instance; luật Zod dùng chung (email, số điện thoại, họ tên) |
| Kiểm tra tự động | `npm run lint`, `tsc --noEmit` trước khi merge |

---

## 12. Thiết kế UI/UX

### 12.1. Bảng màu

Tone **xanh nhạt, sáng và thoáng**: nền trang xanh rất nhạt, nội dung đặt trên thẻ trắng, hành động chính là nút đen bo tròn, màu nhấn xanh thép dành cho tìm kiếm, liên kết và lựa chọn đang bật.

| Vai trò | Màu | Sử dụng |
|---|---|---|
| Nền trang | `#E8F0F9` (xanh rất nhạt) | Nền toàn trang; header trong suốt trên nền này |
| Bề mặt | `#FFFFFF`, phụ `#F3F6FA` | Thẻ, form, bảng, menu header dạng khối trắng bo tròn; ô thông tin phụ, tiêu đề bảng |
| Chính (Dark) | `#1C1C1E` | Nút hành động chính dạng viên thuốc ("Đặt ngay", "Đăng nhập", "Xác nhận đặt phòng"), tab đang chọn, footer |
| Nhấn (Accent) | Nền `#4A78AD` (xanh thép), chữ `#3A6496`, nền nhạt `#DCE8F5` | Nút "Tìm", ô điểm đánh giá, ô chọn/radio đã chọn, thanh trượt giá; liên kết; nhãn "Huỷ miễn phí" (chữ nhấn trên nền nhạt) |
| Success | `#187549`, nền nhạt `#E3F3EA` | Đặt phòng thành công, trạng thái "Đã xác nhận", "Hoạt động" |
| Danger | `#B83232`, nền nhạt `#FBE9E9` | Lỗi validation, huỷ đơn, "Không hoàn tiền", "Đã khoá" |
| Chữ | Chính `#1C1C1E`, thân `#4B5563`, phụ `#5F6B7A` | Tiêu đề, nội dung, chú thích; sao hạng khách sạn dùng màu chữ phụ |
| Viền | `#DDE3EA` | Viền thẻ, ô nhập, đường kẻ bảng |

Màu khai báo bằng biến SASS và **ghi đè biến Bootstrap**: `$primary` = Nhấn, `$dark` = Chính, `$success`, `$danger`, `$border-color`. Bootstrap 5.3 dùng `$body-bg` làm nền cho mọi bề mặt (thẻ, ô nhập, modal, bảng…), nên `$body-bg` để trắng, còn nền trang khai báo riêng `$page-bg` và gán cho `<body>`. Trên Figma, các màu này là bộ biến (Variables) "Màu Vivu Stay", nên đổi tone chỉ cần sửa giá trị biến.

Độ tương phản đạt **WCAG AA** (chữ thường tối thiểu 4.5:1), đã kiểm tra từng cặp: chữ trắng trên nút đen 17:1, trên nút nhấn 4.6:1; liên kết `#3A6496` trên nền trang 5.3:1; chữ phụ trên nền trang 4.7:1; chữ trên nền nhạt của Nhấn, Success, Danger từ 4.9:1 trở lên. Vì vậy chữ màu nhấn dùng `#3A6496` (đậm hơn màu nền nút `#4A78AD`).

### 12.2. Font chữ

- **Be Vietnam Pro** (tải qua `next/font`, không chặn hiển thị), thiết kế cho tiếng Việt.
- Cỡ chữ: nội dung 16px, tiêu đề trang 28–32px, tiêu đề mục 20–24px, chú thích 14px.

### 12.3. Bố cục

- Lưới 12 cột Bootstrap, nội dung tối đa 1200px, khoảng cách bội số 4/8px.
- Thẻ trắng bo góc 16px, viền mảnh `#DDE3EA`; ô nhập bo 12px; nút, chip và tab bo tròn hoàn toàn (dạng viên thuốc).
- **Giá luôn ở cùng một vị trí** (góc phải thẻ), có ghi rõ "cho N đêm, M khách", tránh hiểu nhầm giá/đêm và tổng giá.
- Hành động chính là nút đen; nút "Tìm" dùng màu Nhấn; hành động phụ dạng viền; hành động nguy hiểm (huỷ đơn, xoá) màu Danger.

### 12.4. Animation

| Vị trí | Hiệu ứng |
|---|---|
| Thẻ khách sạn | Nâng nhẹ + phóng ảnh khi hover |
| Nút tim | Hiệu ứng nảy khi bấm |
| Tải dữ liệu | Skeleton nhấp nháy |
| Các bước đặt phòng | Thanh tiến trình chuyển bước |
| Modal, Offcanvas | Trượt, mờ dần |
| Thông báo | Toast trượt vào |
| Trợ năng | Tắt animation khi bật `prefers-reduced-motion` |

### 12.5. Trạng thái giao diện

Mọi màn hình có đủ: **đang tải**, **có dữ liệu**, **trống** (kèm hướng dẫn), **lỗi** (kèm nút thử lại).

### 12.6. Trợ năng

- Ảnh có `alt`; nút chỉ có icon có `aria-label`.
- Label gắn với ô nhập; lỗi gắn bằng `aria-describedby`.
- Dùng được bằng bàn phím (Tab, Enter, Esc).

---

## 13. Responsive

| Thiết bị | Độ rộng | Breakpoint | Bố cục |
|---|---|---|---|
| iPhone SE / 13 / 15 | 375–430px | `xs` (< 576px) | 1 cột; menu Offcanvas; thanh tìm kiếm xếp dọc; bộ lọc mở bằng nút; giá + nút "Đặt" cố định ở đáy trang khách sạn; bảng admin thành thẻ |
| iPad mini / iPad (dọc) | 768–834px | `md` (≥ 768px) | Thẻ khách sạn ngang; bộ lọc mở bằng nút; sidebar admin thu gọn |
| iPad Pro / iPad ngang | 1024–1180px | `lg` (≥ 992px) | Bộ lọc cột trái; tóm tắt đặt phòng dính bên phải |
| Desktop | ≥ 1200px | `xl` | Bố cục đầy đủ |

Kiểm thử bằng Chrome DevTools (iPhone SE, iPhone 14 Pro Max, iPad Mini, iPad Air, iPad Pro) và thiết bị thật nếu có.

---

## 14. Tính năng mở rộng

| # | Tính năng | Mô tả |
|---|---|---|
| 1 | **Cảnh báo thay đổi giá** | So sánh giá lúc tìm và giá lúc giữ giá; báo nếu khác, kể cả khi chính sách huỷ hoặc bữa ăn thay đổi |
| 2 | **Hiển thị chính sách huỷ dễ hiểu** | Chuyển dữ liệu chính sách thành câu "Huỷ miễn phí trước 18:00 ngày 20/01/2027", tính phí huỷ dự kiến trước khi huỷ |
| 3 | **Chống đặt trùng** | Mã tham chiếu duy nhất mỗi lần đặt, khoá nút khi đang gửi |
| 4 | **Bộ lọc & sắp xếp trên URL** | Chia sẻ link kết quả, tải lại không mất |
| 5 | **Tìm điểm đến không dấu** | "da nang" ra "Đà Nẵng" |
| 6 | **Bản đồ** | Xem khách sạn trên bản đồ (Leaflet + OpenStreetMap) |
| 7 | **Yêu thích & đã xem gần đây** | Lưu để so sánh sau |
| 8 | **Đánh giá có xác thực** | Chỉ người đã đặt phòng mới được đánh giá |
| 9 | **Dashboard thống kê** | Số liệu và biểu đồ cho admin |
| 10 | **Proxy giấu API key** | Route Handler của Next.js; key không lộ trong code trình duyệt |
| 11 | **Mock API thay thế được** | Kiến trúc cho phép thay Mock API bằng back-end thật không sửa giao diện |
| 12 | **SEO cơ bản** | Tiêu đề, mô tả riêng cho từng trang |

---

## 15. Wireframe

**Công cụ:** Figma. Mỗi màn hình có khung **Desktop (1440px)** và **iPhone (390px)**; bốn màn hình chính có thêm **iPad (820px)**.

| # | Khung | Desktop | iPad | iPhone |
|---|---|---|---|---|
| 1 | Trang chủ | ✔ | ✔ | ✔ |
| 2 | Kết quả tìm kiếm (+ bộ lọc Offcanvas, + chế độ bản đồ) | ✔ | ✔ | ✔ |
| 3 | Chi tiết khách sạn (+ bảng phòng trống) | ✔ | ✔ | ✔ |
| 4 | Đặt phòng — nhập thông tin | ✔ | ✔ | ✔ |
| 5 | Đặt phòng — xác nhận (+ hộp thoại đổi giá) | ✔ | | ✔ |
| 6 | Đặt phòng thành công / chi tiết đơn (+ hộp thoại huỷ) | ✔ | | ✔ |
| 7 | Chuyến đi của tôi | ✔ | | ✔ |
| 8 | Yêu thích | ✔ | | ✔ |
| 9 | Tài khoản | ✔ | | ✔ |
| 10 | Đăng nhập | ✔ | | ✔ |
| 11 | Đăng ký (+ trạng thái lỗi) | ✔ | | ✔ |
| 12 | Admin — Dashboard | ✔ | | ✔ |
| 13 | Admin — Bảng quản lý (mẫu chung) + Modal thêm/sửa | ✔ | | ✔ |
| 14 | 404 / Lỗi chung | ✔ | | ✔ |

### Phác thảo

**Trang chủ (desktop)**

```
┌──────────────────────────────────────────────────────────────────┐
│ [Logo Vivu Stay]                       Chuyến đi  [Đăng nhập]    │
├──────────────────────────────────────────────────────────────────┤
│          Tìm chỗ nghỉ cho chuyến đi tiếp theo                    │
│ ┌───────────────┬─────────────────────┬──────────────────┬─────┐ │
│ │ 📍 Bạn đi đâu? │ 📅 20/01 — 23/01     │ 👤 2 người · 1 phòng│[TÌM]│ │
│ └───────────────┴─────────────────────┴──────────────────┴─────┘ │
├──────────────────────────────────────────────────────────────────┤
│ Điểm đến nổi bật                                                 │
│ [Đà Nẵng] [Hà Nội] [Đà Lạt] [Phú Quốc] [Hồ Chí Minh]             │
│ Khách sạn được đánh giá cao                                      │
│ [card] [card] [card] [card]                                      │
├──────────────────────────────────────────────────────────────────┤
│ Footer                                                           │
└──────────────────────────────────────────────────────────────────┘
```

**Kết quả tìm kiếm (desktop)**

```
┌──────────────────────────────────────────────────────────────────┐
│ Header + thanh tìm kiếm thu gọn                                  │
├────────────────┬─────────────────────────────────────────────────┤
│ [Xem bản đồ]   │ Đà Nẵng: 86 chỗ nghỉ          Sắp xếp: [Giá ▾]  │
│ BỘ LỌC         │ ┌────────┬──────────────────────────┬─────────┐ │
│ Giá            │ │  ảnh   │ Tên khách sạn ★★★★       │ [8.6]   │ │
│ [====o====]    │ │        │ 📍 Sơn Trà · 1,2 km biển  │ Tuyệt vời│ │
│ Hạng sao       │ │        │ ✔ Huỷ miễn phí           │ 3 đêm   │ │
│ ☐ 3 ☐ 4 ☐ 5    │ │        │ Bao gồm bữa sáng         │ 4.200.000│ │
│ Điểm đánh giá  │ │        │                          │[Xem chỗ │ │
│ ☐ Huỷ miễn phí │ │        │                          │ trống]  │ │
│ Tiện nghi ...  │ └────────┴──────────────────────────┴─────────┘ │
│                │                 « 1 2 3 »                       │
└────────────────┴─────────────────────────────────────────────────┘
```

**Chi tiết khách sạn (iPhone)**

```
┌──────────────────────┐
│ ←  Tên khách sạn   ♡ │
│ [    ảnh lớn       ] │
│ ★★★★  [8.6] Tuyệt vời │
│ 📍 Địa chỉ           │
│ Tiện nghi (icon)     │
│ ── Phòng trống ──    │
│ Deluxe Double        │
│ 2 khách · Bữa sáng   │
│ ✔ Huỷ miễn phí       │
│ 4.200.000₫ [Chọn]    │
│ ── Đánh giá ──       │
│ ── Bản đồ ──         │
├──────────────────────┤
│ Từ 3.600.000₫ [Đặt]  │ ← thanh cố định
└──────────────────────┘
```

---

## 16. Quản lý source code và công việc

### 16.1. GitHub

- Nhánh: `main` (ổn định, tự deploy), `develop` (tích hợp), `feature/<tên>`.
- Quy trình: nhánh feature → Pull Request vào `develop` → lint + build → merge → định kỳ merge `develop` vào `main`.
- Commit theo **Conventional Commits**:
  - `feat: thêm bộ lọc huỷ miễn phí`
  - `fix: sửa tính số đêm qua tháng`
  - `style: responsive thẻ khách sạn trên iPad`
  - `refactor: tách RoomRateTable`
  - `docs: cập nhật báo cáo`
- **Bảo mật:** `LITEAPI_KEY` nằm trong `.env.local` (đã `.gitignore`) và trong cài đặt Vercel; repository chỉ có `.env.example`.

### 16.2. Trello

Cột: **Backlog → To do → In progress → Review → Done**. Mỗi thẻ có mô tả, checklist, nhãn (UI / API / Mock / Bug / Docs), hạn chót.

### 16.3. Kế hoạch

| Giai đoạn | Công việc | Thời lượng |
|---|---|---|
| 1. Phân tích & thiết kế | Tài liệu này, wireframe Figma, Trello, đăng ký LiteAPI, kiểm tra dữ liệu Việt Nam | 2 ngày |
| 2. Nền tảng | Next.js + TS + SASS, theme, Axios + RTK Query, **proxy LiteAPI**, **Mock API**, layout | 3 ngày |
| 3. Xác thực | Đăng ký, đăng nhập, bảo vệ route, menu người dùng | 1 ngày |
| 4. Tìm kiếm | Trang chủ, thanh tìm kiếm, kết quả, lọc, sắp xếp, bản đồ | 3 ngày |
| 5. Khách sạn & đặt phòng | Chi tiết, bảng phòng trống, prebook, checkout, book, xác nhận | 4 ngày |
| 6. Sau đặt phòng | Chuyến đi, chi tiết đơn, huỷ, sửa thông tin, đánh giá, yêu thích, tài khoản | 2 ngày |
| 7. Quản trị | Dashboard + 4 trang quản lý | 3 ngày |
| 8. Hoàn thiện | Responsive, animation, trợ năng, sửa lỗi | 2 ngày |
| 9. Nộp bài | Deploy, README, video, báo cáo | 1 ngày |
| **Tổng** | | **~21 ngày** |

---

## 17. Cài đặt và triển khai

### 17.1. Chạy trên máy

```bash
npm install
cp .env.example .env.local    # điền LITEAPI_KEY
npm run dev                   # http://localhost:3000
npm run build && npm start    # bản production
npm run lint
```

### 17.2. Biến môi trường

| Biến | Ý nghĩa | Phía |
|---|---|---|
| `LITEAPI_KEY` | Sandbox key của LiteAPI | Chỉ server (Route Handler) |

Mock API không cần biến môi trường.

### 17.3. Lấy LiteAPI key

1. Đăng ký tài khoản miễn phí trên trang LiteAPI (không cần thẻ tín dụng).
2. Vào dashboard → **Profile** → sao chép **sandbox key** (bắt đầu bằng `sand_`).
3. Dán vào `.env.local` và vào Environment Variables của Vercel.
4. Kiểm tra: mở `http://localhost:3000/api/lite/data/hotels?countryCode=VN&limit=1`. Có dữ liệu là key hợp lệ.

### 17.4. Deploy Vercel

1. Đẩy code lên GitHub.
2. Vercel → **Add New Project** → chọn repository.
3. Thêm biến `LITEAPI_KEY`.
4. **Deploy**. Mỗi lần push lên `main`, Vercel tự build lại.

---

## 18. Rủi ro, hạn chế và điểm cần xác minh

### 18.1. Rủi ro và hạn chế

| Rủi ro / hạn chế | Ảnh hưởng | Cách xử lý |
|---|---|---|
| Sandbox giới hạn 5 request/giây | Có thể lỗi `429` khi nhiều người dùng cùng lúc | Cache RTK Query, cache proxy, debounce, tự thử lại |
| Tìm giá có thể chậm (vài giây) | Người dùng chờ | Skeleton, thông báo "đang tìm giá tốt nhất", cho phép huỷ tìm |
| Dữ liệu Mock API nằm trên từng trình duyệt | Tài khoản tạo ở máy A không có ở máy B | Tài khoản demo có sẵn; nút "Khôi phục dữ liệu mẫu"; nêu rõ trong README |
| Bảo mật Mock API là mô phỏng | Người dùng có thể sửa `localStorage` | Mục đích là thể hiện luồng xác thực/phân quyền; hướng nâng cấp: back-end thật |
| Proxy không xác thực người dùng phía server | Người biết đường dẫn có thể gọi proxy | Chỉ cho phép danh sách đường dẫn cố định; key là sandbox, không phát sinh tiền |
| Đặt phòng là giả lập (sandbox) | Không phải đơn thật | Ghi rõ trên giao diện; đây là chủ đích để demo an toàn |
| Ảnh khách sạn từ nhiều nguồn | Có ảnh lỗi | `SafeImage` có ảnh dự phòng |

### 18.2. Kết quả kiểm tra với sandbox key (23/12/2026)

| Điểm | Kết quả | Ghi chú cho thiết kế |
|---|---|---|
| Khách sạn tại Việt Nam | ✔ **31.572 khách sạn**. Ví dụ: TP.HCM 4.843, Hà Nội 4.192, Đà Nẵng 1.874, Đà Lạt 1.728, Vũng Tàu 1.411, Phú Quốc 1.270, Hội An 1.147, Nha Trang 1.043, Huế 591 | Có ảnh, hạng sao, điểm đánh giá và số lượt đánh giá |
| Danh sách thành phố `GET /data/cities?countryCode=VN` | ✔ 1.215 địa danh | Tên **không dấu** ("Da Nang", "Hanoi"); nhiều địa danh rất nhỏ. Ô gợi ý ưu tiên điểm đến nổi bật, hiển thị tên có dấu qua bảng ánh xạ |
| Tên thành phố phải khớp chính xác | ⚠ "Sapa" chỉ có 5 kết quả | Tìm theo tên chuẩn của LiteAPI (ví dụ "Sa Pa"); điểm đến nổi bật lưu sẵn tên chuẩn |
| Danh mục tiện nghi `GET /data/facilities` | ✔ 820 tiện nghi | Bộ lọc chỉ hiện nhóm tiện nghi phổ biến |
| Tìm giá bằng `VND` | ✔ Trả giá VND trực tiếp. Ví dụ Đà Nẵng, 3 đêm, 2 người lớn: 5.638.515₫ – 33.473.809₫ | Không cần tự quy đổi tiền tệ |
| Giá kèm bữa ăn và chính sách huỷ | ✔ Có `boardName` ("Breakfast Included", "Room Only") và `refundableTag` (RFN/NRFN) | Đủ dữ liệu cho bộ lọc "Huỷ miễn phí" và "Bữa sáng" |
| Phương thức `ACC_CREDIT_CARD` khi đặt phòng | Chưa thử | Kiểm tra khi làm luồng đặt phòng; phương án dự phòng: Payment SDK ở chế độ thử nghiệm |

---

## 19. Kịch bản demo và checklist nộp bài

### 19.1. Video demo (khoảng 10 phút)

1. **Giới thiệu** (30s): đề tài, công nghệ, nguồn dữ liệu, link GitHub và web.
2. **Tìm kiếm**: gõ "da nang" → chọn gợi ý → chọn ngày, 2 người lớn + 1 trẻ em (nhập tuổi) → Tìm.
3. **Lọc & sắp xếp**: 4 sao, huỷ miễn phí, giá thấp → cao; xem bản đồ; copy link mở tab mới vẫn giữ bộ lọc.
4. **Chi tiết khách sạn**: ảnh, tiện nghi, đánh giá, bản đồ; xem bảng phòng trống và chính sách huỷ.
5. **Đặt phòng khi chưa đăng nhập** → chuyển đăng nhập → quay lại đúng phòng.
6. **Đăng ký** (cố tình nhập sai để thấy validation) hoặc dùng tài khoản demo.
7. **Checkout**: nhập thông tin khách → xác nhận → trang đặt thành công.
8. **Chuyến đi**: xem đơn, sửa tên khách, huỷ đơn (xem phí huỷ dự kiến).
9. **Đánh giá** khách sạn đã đặt; **yêu thích**.
10. **Admin**: dashboard → người dùng (khoá tài khoản) → đơn đặt phòng → ẩn đánh giá → sửa điểm đến nổi bật.
11. **Responsive**: iPhone, iPad trong DevTools.
12. **Code** (1–2 phút): cấu trúc thư mục, proxy giấu key, Mock API, RTK Query, Zod, Trello, lịch sử commit.

### 19.2. Checklist

- [ ] Giảng viên đồng ý đề tài
- [ ] Wireframe Figma (link xem)
- [ ] Link GitHub (README đầy đủ, commit rõ ràng)
- [ ] Link web Vercel hoạt động
- [ ] Link video YouTube
- [ ] Link Trello
- [ ] File báo cáo này

---

## 20. Phụ lục: câu hỏi thường gặp

**Dự án chỉ làm Front-end, vì sao có Route Handler chạy trên server?**
LiteAPI yêu cầu không để API key trong code trình duyệt. Route Handler của Next.js chỉ **chuyển tiếp request và gắn key**, không chứa logic nghiệp vụ hay database. Đây là cách làm tiêu chuẩn khi Front-end cần gọi API có key bí mật.

**Vì sao cần Mock API?**
LiteAPI không có tài khoản người dùng, đánh giá nội bộ, yêu thích hay quản trị nội dung. Mock API mô phỏng một back-end REST với endpoint, mã lỗi và phân quyền như thật, nên giao diện được xây đúng chuẩn và có thể nối back-end thật sau này mà không sửa giao diện.

**Đặt phòng có mất tiền không?**
Không. Môi trường sandbox của LiteAPI giả lập toàn bộ đơn đặt phòng, không phát sinh thanh toán.

**Vì sao cần bước giữ giá (prebook)?**
Giá phòng thay đổi liên tục. Bước giữ giá xác nhận giá cuối cùng và chính sách huỷ trước khi đặt; nếu khác lúc tìm kiếm, người dùng được báo trước. Đây là luồng chuẩn của các hệ thống đặt phòng.

**RTK Query khác gì `createAsyncThunk`?**
RTK Query tự sinh hook gọi API, tự cache, tự gọi lại khi dữ liệu liên quan thay đổi. Với LiteAPI giới hạn 5 request/giây, cache giúp giảm đáng kể số lần gọi.

**Vì sao dùng Zod?**
Luật validation khai báo một lần, sinh kiểu TypeScript cho form và dùng chung giữa nhiều form.

**Mật khẩu trong Mock API có an toàn không?**
Mật khẩu được băm SHA-256 trước khi lưu và không bao giờ lưu dạng chữ thường. Tuy nhiên dữ liệu nằm trên trình duyệt nên đây chỉ là **mô phỏng** quy trình xác thực; sản phẩm thật cần back-end với cơ chế băm chuyên dụng (bcrypt/argon2) và cookie `httpOnly`.

**Nếu LiteAPI lỗi trong buổi báo cáo?**
Các phần dùng Mock API (tài khoản, yêu thích, đánh giá, quản trị) vẫn hoạt động. Phần khách sạn hiện thông báo lỗi kèm nút thử lại. Video demo quay trước là phương án dự phòng.
