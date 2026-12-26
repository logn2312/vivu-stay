# Trello — Vivu Stay

## Tiến độ (cập nhật 25/12/2026)

Bảng Trello: https://trello.com/b/7u0u1Q1m (đang riêng tư; trước khi nộp đổi sang Public hoặc mời giảng viên)

**Tổng: 35 thẻ — xong 12 · đang làm 1 · chưa làm 22.** Phần nền tảng (setup, gọi API, store, Mock API) gần xong; từ thẻ "Header, Footer" trở đi là làm giao diện.

Quy trình mỗi thẻ: tạo nhánh `feature/...` từ `develop` → code → PR vào `develop` → kéo thẻ sang Review → merge → Done.

### ✅ Đã làm (12)

| # | Thẻ | Kết quả |
|---|---|---|
| 1 | Khởi tạo project Next.js + TypeScript + SASS | Next 16, TypeScript strict |
| 2 | Lấy LiteAPI sandbox key, kiểm tra dữ liệu Việt Nam | Key trong `.env.local` (không commit) |
| 3 | Báo cáo phân tích & thiết kế | `docs/BAO-CAO-PHAN-TICH-THIET-KE.md` + bản HTML trong artifact |
| 4 | Giảng viên duyệt đề tài | |
| 5 | Wireframe: 33 khung SVG + Kết quả tìm kiếm trên Figma | `docs/wireframes/` |
| 6 | Trang Tổng quan UI/UX trong báo cáo | `docs/bao-cao/ui-ux.html` |
| 7 | Git + GitHub repo | https://github.com/logn2312/vivu-stay · `main` deploy, `develop` làm việc |
| 8 | SCSS theme + Bootstrap | PR #1 |
| 9 | Root layout: font, icon, Toaster | PR #1 |
| 10 | Khai báo types LiteAPI & Mock API | PR #2 · dữ liệu mẫu ở `docs/api-mau/` |
| 11 | Proxy Route Handler LiteAPI | PR #3 · `/api/lite/[...path]`, cache `/data/*` |
| 12 | Axios + RTK Query base | PR #4 · `liteApi.getCities`, chuẩn hoá lỗi, thử lại khi 429 |

### 🔄 Đang làm (1)

| Thẻ | Trạng thái |
|---|---|
| Mock API core: db, adapter, router, seed | Code xong, đã thử trên trình duyệt; chờ commit + PR (nhánh `feature/mock-core`). Tài khoản demo: `user@vivustay.demo` / `User@123`, `admin@vivustay.demo` / `Admin@123` |

### ⬜ Chưa làm (22), theo thứ tự nên làm

| # | Thẻ | Nhãn | Ghi chú |
|---|---|---|---|
| 1 | Header, Footer, layout (site) | UI | Thay trang thử theme ở `app/page.tsx` |
| 2 | Đăng nhập / Đăng ký | UI · Mock | Thêm `/auth/register`, `/auth/login`, `/auth/logout`; `authSlice`; xử lý 401; nút "Khôi phục dữ liệu mẫu" |
| 3 | Bảo vệ route + UserMenu | UI | |
| 4 | Thanh tìm kiếm | UI · API | Dùng `getCities` có sẵn |
| 5 | Trang chủ | UI · API · Mock | Dùng `getDestinations` có sẵn |
| 6 | Trang kết quả tìm kiếm | UI · API | Ghép giá (`/hotels/rates`) với tên, ảnh (`/data/hotels`) |
| 7 | Bản đồ khách sạn | UI | Leaflet |
| 8 | Chi tiết khách sạn | UI · API | `starRating`, đổi `cancelTime` từ GMT |
| 9 | Checkout + đặt phòng | UI · API · Mock | Kiểm tra lại type `Booking` với dữ liệu thật |
| 10 | Chuyến đi + chi tiết đơn | UI · API · Mock | |
| 11 | Đánh giá | UI · Mock | |
| 12 | Yêu thích + đã xem gần đây | UI · Mock | |
| 13 | Trang tài khoản | UI · Mock | |
| 14 | Admin: layout + Dashboard | UI | |
| 15 | Admin: Người dùng | UI · Mock | |
| 16 | Admin: Đơn đặt phòng | UI · API | |
| 17 | Admin: Đánh giá | UI · Mock | |
| 18 | Admin: Điểm đến nổi bật | UI · Mock | Thêm/sửa/xoá destinations; đổi ảnh tạm trong seed |
| 19 | Responsive + trạng thái + trợ năng | UI | |
| 20 | Deploy Vercel + README | Docs | Khai báo `LITEAPI_KEY` trong Environment Variables của Vercel |
| 21 | Video demo + nộp bài | Docs | Kịch bản ở mục 19 báo cáo |
| 22 | Đưa wireframe SVG vào Figma | Docs | Làm tay trong Figma, xen kẽ lúc nào cũng được |

### 📌 Việc lẻ còn treo

- Trello: kéo các thẻ cho khớp bảng trên; trước khi nộp đổi bảng sang Public hoặc mời giảng viên.
- iCloud đang tạo bản sao `… 2` trong project (thư mục `Documents` đồng bộ iCloud): nên chuyển project ra ngoài, ví dụ `~/Dev/vivu-stay`.
- Báo cáo HTML trong artifact: cập nhật cột `displayName` của bảng DESTINATIONS cho khớp bản Markdown.
- Thẻ Đăng nhập: kiểm tra font của toast.

## 1. Tạo bảng

- **Tên bảng:** `Vivu Stay — Capstone`
- **Các cột (list), theo thứ tự:** `Backlog` · `To do` · `In progress` · `Review` · `Done`
- **Nhãn (label):** vào menu bảng → Labels, đổi tên các nhãn màu có sẵn:

| Màu | Tên nhãn | Dùng cho |
|---|---|---|
| Xanh lá | Setup | Cấu hình, nền tảng |
| Xanh dương | UI | Giao diện, màn hình |
| Tím | API | Gọi LiteAPI |
| Cam | Mock | Mock API |
| Đỏ | Bug | Lỗi cần sửa |
| Xám/Đen | Docs | Tài liệu, wireframe, nộp bài |

## 2. Thẻ đã xong → dán vào cột `Done`

Bấm "Add a card" ở cột Done, dán cả khối dưới đây, Trello hỏi tạo nhiều thẻ thì chọn **Create 7 cards**.

```
Khởi tạo project Next.js + TypeScript + SASS
Lấy LiteAPI sandbox key, kiểm tra dữ liệu Việt Nam
Báo cáo phân tích & thiết kế
Giảng viên duyệt đề tài
Wireframe: 33 khung SVG + Kết quả tìm kiếm trên Figma
Trang Tổng quan UI/UX trong báo cáo
Git + GitHub repo
```

Thẻ `Wireframe: 33 khung SVG…` gắn nhãn `Docs`, dán link file Figma và link báo cáo vào phần mô tả thẻ. Thẻ `Git + GitHub repo` dán link repo.

### Thẻ chờ duyệt → dán vào cột `Review`

Chọn **Create 2 cards**, dán link PR #1 vào cả hai thẻ. Merge PR xong thì kéo sang `Done`.

```
SCSS theme + Bootstrap
Root layout: font, icon, Toaster
```

## 3. Thẻ cần làm → dán vào cột `Backlog`

Dán cả khối, chọn **Create 26 cards**. Thứ tự từ trên xuống là thứ tự nên làm.

```
Đưa wireframe SVG vào Figma
Khai báo types LiteAPI & Mock API
Proxy Route Handler LiteAPI
Axios + RTK Query base
Mock API core: db, adapter, router, seed
Header, Footer, layout (site)
Đăng nhập / Đăng ký
Bảo vệ route + UserMenu
Thanh tìm kiếm
Trang chủ
Trang kết quả tìm kiếm
Bản đồ khách sạn
Chi tiết khách sạn
Checkout + đặt phòng
Chuyến đi + chi tiết đơn
Đánh giá
Yêu thích + đã xem gần đây
Trang tài khoản
Admin: layout + Dashboard
Admin: Người dùng
Admin: Đơn đặt phòng
Admin: Đánh giá
Admin: Điểm đến nổi bật
Responsive + trạng thái + trợ năng
Deploy Vercel + README
Video demo + nộp bài
```

## 4. Nhãn và checklist cho từng thẻ

Mở thẻ → **Labels** chọn nhãn → **Checklist** đặt tên "Việc cần làm" → dán khối checklist vào ô thêm mục (Trello tạo mỗi dòng một mục).

### Git + GitHub repo — `Setup`
```
git init, commit đầu tiên
Tạo repo trên GitHub, push nhánh main
Tạo nhánh develop
Kiểm tra .env.local không bị đưa lên GitHub
```

### Đưa wireframe SVG vào Figma — `Docs`

33 khung đã vẽ xong ở `docs/wireframes/` (xem `docs/wireframes/index.html`). Việc còn lại là đưa vào file Figma để hội đồng xem được bằng Figma.

```
Page Khách: kéo SVG 01, 03, 14 vào Section Khách
Page Khách: kéo SVG 04, 05, 06 vào Section Đặt phòng
Page Tài khoản & Admin: kéo SVG 07–11 và 12–13 vào 2 Section
Xoá khung Trang chủ đen trắng cũ trên page Khách
Biến màu: Chữ/Phụ đổi thành #5F6B7A
Biến màu: thêm Nhấn/Chữ #3A6496, Success #187549, Danger #B83232
Chia sẻ file Figma ở chế độ xem, dán link vào README và báo cáo
```

### SCSS theme + Bootstrap — `Setup` `UI`

Màu lấy đúng bảng ở mục 12.1 báo cáo (tone xanh nhạt): nền `#E8F0F9`, chính `#1C1C1E`, nhấn `#4A78AD` (chữ nhấn `#3A6496`), success `#187549`, danger `#B83232`.

```
Xoá file mẫu của create-next-app
styles/_variables.scss: màu theo mục 12.1, font, breakpoint, bo góc 16/12px
styles/_bootstrap.scss: ghi đè biến rồi import Bootstrap
styles/_mixins.scss
styles/globals.scss
Nút dạng viên thuốc: $btn-border-radius tròn hẳn, nút chính dùng btn-dark
Tắt cảnh báo deprecation của Sass trong next.config.ts
```

### Root layout: font, icon, Toaster — `Setup`
```
Font Be Vietnam Pro qua next/font
Import globals.scss, bootstrap-icons
Toaster (sonner)
Metadata chung: title template, description
```

### Khai báo types LiteAPI & Mock API — `Setup` `API` `Mock`
```
types/lite.ts: Hotel, HotelDetail, RoomType, Rate, Prebook, Booking
types/app.ts: User, Review, Destination, ApiResponse
```

### Proxy Route Handler LiteAPI — `API`
```
app/api/lite/[...path]/route.ts
Danh sách đường dẫn cho phép
Chọn host api / book theo đường dẫn
Gắn X-API-Key từ LITEAPI_KEY
Cache dữ liệu tĩnh /data/*
Kiểm tra: /api/lite/data/hotels?countryCode=VN&limit=1
```

### Axios + RTK Query base — `Setup` `API`
```
services/http.ts: liteHttp, appHttp
Interceptor: gắn token, chuẩn hoá lỗi
services/baseQuery.ts: axiosBaseQuery
services/liteApi.ts, services/appApi.ts (khung)
store/index.ts, store/hooks.ts, StoreProvider
Bọc app trong StoreProvider ở app/layout.tsx
```

### Mock API core: db, adapter, router, seed — `Mock`
```
mock/db.ts: đọc/ghi bảng trong localStorage
mock/adapter.ts: chặn request Axios
mock/router.ts: khớp method + đường dẫn + :param
Hàm ok() / fail() trả { statusCode, message, content }
Kiểm tra token và vai trò
Độ trễ giả lập 300–600 ms
seed.json: tài khoản demo USER + ADMIN, điểm đến nổi bật
resetDb(): khôi phục dữ liệu mẫu (nút đặt ở thẻ Đăng nhập)
```

### Header, Footer, layout (site) — `UI`
```
Header desktop + menu Offcanvas mobile
Footer
app/(site)/layout.tsx
```

### Đăng nhập / Đăng ký — `UI` `Mock`
```
schemas/auth.ts (Zod)
components/common/FormField.tsx
Mock: /auth/register, /auth/login, /auth/logout, /auth/me
Mật khẩu băm SHA-256
authSlice: lưu user, token
LoginView, RegisterView, layout (auth)
Hiện tài khoản demo ở trang đăng nhập
Nút "Khôi phục dữ liệu mẫu" gọi resetDb()
Kiểm tra: email trùng báo 409
```

### Bảo vệ route + UserMenu — `UI`
```
hooks/useRequireAuth (nhớ trang cũ để quay lại)
Chặn /admin với USER
UserMenu: Chuyến đi, Yêu thích, Tài khoản, Quản trị, Đăng xuất
Kiểm tra: tải lại trang vẫn đăng nhập
```

### Thanh tìm kiếm — `UI` `API`
```
lib/text.ts: bỏ dấu tiếng Việt
Bảng ánh xạ tên thành phố có dấu ↔ tên LiteAPI
DestinationAutocomplete (debounce 300 ms)
DateRangeField (tối đa 30 đêm)
GuestPicker (phòng, người lớn, trẻ em + tuổi)
schemas/search.ts
Bấm Tìm → /search với tham số trên URL
```

### Trang chủ — `UI` `API` `Mock`
```
Hero + SearchBar
Điểm đến nổi bật (Mock /destinations)
Khách sạn đánh giá cao (LiteAPI /data/hotels)
Đã xem gần đây
Skeleton khi tải
```

### Trang kết quả tìm kiếm — `UI` `API`
```
liteApi: searchRates (POST /hotels/rates)
hooks/useSearchParamsState
HotelCard: giá cho N đêm, nhãn huỷ miễn phí
FilterPanel: giá, sao, điểm, tiện nghi, bữa ăn, huỷ miễn phí
SortSelect
Pagination
Trạng thái trống + lỗi + thử lại
Bộ lọc Offcanvas trên mobile
```

### Bản đồ khách sạn — `UI`
```
HotelMap (Leaflet, tải bằng next/dynamic ssr:false)
Ghim kèm giá
Nút chuyển Danh sách / Bản đồ
```

### Chi tiết khách sạn — `UI` `API`
```
liteApi: getHotel, getReviews
HotelGallery (xem ảnh toàn màn hình)
HotelOverview, FacilityList
RoomRateTable: phòng, bữa ăn, chính sách huỷ, giá
ReviewSection: LiteAPI + Mock
Bản đồ vị trí
Thanh giá cố định ở đáy trên mobile
```

### Checkout + đặt phòng — `UI` `API` `Mock`
```
liteApi: prebook, book
checkoutSlice
Thanh tiến trình các bước
Form người đặt + khách từng phòng (Zod)
Hộp thoại khi giá / chính sách thay đổi
Thanh toán ACC_CREDIT_CARD + clientReference
Khoá nút khi đang gửi
Lưu Mock /my-bookings
Trang đặt thành công
```

### Chuyến đi + chi tiết đơn — `UI` `API` `Mock`
```
Tab Sắp tới / Đã hoàn thành / Đã huỷ
liteApi: getBooking, cancelBooking, amendBooking
Hộp thoại huỷ kèm phí dự kiến
Form sửa thông tin khách
```

### Đánh giá — `UI` `Mock`
```
Mock: /reviews (GET, POST, PUT, DELETE)
Chỉ người đã đặt mới đánh giá
Form: điểm 1–10, tiêu đề, hài lòng, chưa hài lòng
```

### Yêu thích + đã xem gần đây — `UI` `Mock`
```
Mock: /wishlist
WishlistButton (hiệu ứng nảy)
WishlistView
Lưu đã xem gần đây
```

### Trang tài khoản — `UI` `Mock`
```
Sửa hồ sơ (PUT /me)
Đổi avatar: xem trước, nén ảnh
Đổi mật khẩu (kiểm tra mật khẩu cũ)
```

### Admin: layout + Dashboard — `UI`
```
admin/layout.tsx + AdminSidebar
Chặn người không phải ADMIN
AdminToolbar, ConfirmDialog dùng chung
Thẻ số liệu + biểu đồ đơn theo ngày
```

### Admin: Người dùng — `UI` `Mock`
```
Tìm, phân trang
Thêm / sửa trong Modal
Khoá / mở khoá, đổi vai trò, xoá
```

### Admin: Đơn đặt phòng — `UI` `API`
```
liteApi: listBookings
Lọc trạng thái, ngày
Xem chi tiết, huỷ đơn
```

### Admin: Đánh giá — `UI` `Mock`
```
Danh sách, tìm kiếm
Ẩn / hiện, xoá
```

### Admin: Điểm đến nổi bật — `UI` `Mock`
```
Thêm / sửa / xoá
Sắp xếp thứ tự
Chọn thành phố từ danh sách LiteAPI
```

### Responsive + trạng thái + trợ năng — `UI`
```
Kiểm tra iPhone SE, iPhone 14 Pro Max
Kiểm tra iPad Mini, iPad Air, iPad Pro
Mỗi màn hình đủ: đang tải, có dữ liệu, trống, lỗi
Ảnh có alt, nút icon có aria-label, dùng được bằng bàn phím
Tắt animation khi prefers-reduced-motion
not-found.tsx, error.tsx, metadata từng trang
npm run lint, npm run build không lỗi
```

### Deploy Vercel + README — `Docs`
```
Import repo vào Vercel
Thêm biến LITEAPI_KEY
README: giới thiệu, công nghệ, cách chạy, tài khoản demo, link
Cập nhật báo cáo theo thực tế
```

### Video demo + nộp bài — `Docs`
```
Quay video theo kịch bản trong báo cáo
Đăng YouTube
Gửi link GitHub, web, video, Figma, Trello, báo cáo
```

## 5. Cách dùng hằng ngày

- Đầu buổi: kéo 2–3 thẻ từ `Backlog` sang `To do`.
- Đang làm thẻ nào thì kéo sang `In progress`, mỗi lúc chỉ 1 thẻ.
- Code xong, tạo Pull Request, kéo thẻ sang `Review`. Dán link PR vào thẻ.
- Merge xong, kéo sang `Done`.
- Gặp lỗi chưa sửa ngay: tạo thẻ mới nhãn `Bug` ở `Backlog`.
