# Trello — Vivu Stay

## Tiến độ (cập nhật 28/12/2026)

Bảng Trello: https://trello.com/b/7u0u1Q1m (đang riêng tư; trước khi nộp đổi sang Public hoặc mời giảng viên)

**Đã xong 20 thẻ (nền tảng, khung site, đăng nhập, trang chủ, kết quả tìm kiếm + bản đồ, chi tiết khách sạn + yêu thích, đặt phòng, khu vực của tôi, quản trị người dùng + điểm đến). Còn 4 thẻ, gộp từ 22 thẻ cũ**: các phần dùng chung component, state hoặc endpoint được làm cùng một thẻ để khỏi phải quay lại sửa.

Quy trình mỗi thẻ: tạo nhánh `feature/...` từ `develop` → code → PR vào `develop` → kéo thẻ sang Review → merge → Done.

### ✅ Đã làm (20)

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
| 13 | Mock API core: db, adapter, router, seed | PR #5 · `appApi.getDestinations`, `GET /auth/me`; demo `user@vivustay.demo` / `User@123`, `admin@vivustay.demo` / `Admin@123` |
| 14 | Khung site + Đăng nhập | PR #6 · Header, Footer, `/login`, `/register`, `authSlice`, `useRequireAuth`; Mock API thêm register, login, logout |
| 15 | Trang chủ + Thanh tìm kiếm | PR #7 · `SearchBar` (gợi ý điểm đến không dấu, chọn ngày tối đa 30 đêm, chọn phòng + tuổi trẻ em), tìm kiếm trên URL `/search?...`, Điểm đến nổi bật kèm số khách sạn, Khách sạn được đánh giá cao; `/search` tạm chỉ tóm tắt |
| 16 | Kết quả tìm kiếm + Bản đồ | PR #8 · `liteApi.searchRates` (giá rẻ nhất mỗi khách sạn, ~160 khách sạn mỗi thành phố); bộ lọc giá, sao, điểm, tiện nghi, bữa sáng, huỷ miễn phí; 5 cách sắp xếp; phân trang 20; bản đồ Leaflet ghim kèm giá; mọi lựa chọn nằm trên URL |
| 17 | Chi tiết khách sạn + Yêu thích | PR #9 · `/hotels/[id]`: thư viện ảnh toàn màn hình, tổng quan, tiện nghi (dịch sẵn), bảng phòng trống theo loại phòng (`roomMapping`, hạn huỷ đổi sang giờ Việt Nam), đánh giá LiteAPI + Mock, chính sách, bản đồ, thanh giá ở đáy trên mobile; Mock `/wishlist` (GET, POST, DELETE) + `GET /reviews`; nút tim cập nhật lạc quan; `/wishlist`; Đã xem gần đây ở trang chủ |
| 18 | Checkout + đặt phòng | PR #10 · `/checkout`: giữ giá (`prebook`), thanh 4 bước, form người đặt + khách từng phòng (Zod, tự điền từ hồ sơ), hộp thoại khi giá/chính sách đổi, bước xác nhận có mốc huỷ giờ Việt Nam, đặt phòng `ACC_CREDIT_CARD` (sandbox) kèm `clientReference` chống đặt trùng (gặp 4005 thì tra lại đơn), `checkoutSlice`; Mock `/my-bookings` (GET, POST); `/trips/[bookingId]` trang đặt thành công + chi tiết đơn; type `Booking` viết lại theo dữ liệu thật |
| 19 | Khu vực của tôi: Chuyến đi, Đánh giá, Tài khoản | PR #11 · `/trips`: tab Sắp tới / Đã hoàn thành / Đã huỷ trên URL (`?tab=`), đếm số đơn, chi tiết từng đơn lấy từ LiteAPI theo lô 4 đơn (lỗi một phần vẫn hiện phần còn lại); chi tiết đơn: huỷ đơn kèm phí dự kiến theo mốc huỷ (`PUT /bookings/{id}`), sửa tên người đặt + khách từng phòng (`PUT /bookings/{id}/amend`), viết / sửa / xoá đánh giá; `ConfirmDialog` dùng chung (khoá khi đang gửi); `/account`: hồ sơ (ngày sinh, quốc tịch), ảnh đại diện (cắt vuông, nén WEBP 256px), đổi mật khẩu (đăng xuất thiết bị khác); Mock `PUT /me`, `PUT /me/password`, `POST /me/avatar`, `GET /my-reviews`, `POST/PUT/DELETE /reviews`, `PATCH /my-bookings/{id}/cancelled` |
| 20 | Admin (1): layout, Người dùng, Điểm đến | PR #12 · `/admin/*` khung riêng (menu trái trên desktop, menu trượt trên mobile), chỉ ADMIN (USER về trang chủ kèm thông báo, Mock trả 403); `AdminToolbar` dùng chung (tìm không dấu, lọc, nút thêm); `/admin/users`: bảng + thẻ trên mobile, tìm / lọc vai trò, trạng thái / phân trang 8 trên URL, thêm / sửa trong Modal, khoá (đăng xuất mọi phiên) / mở khoá, đổi vai trò, xoá; không tự khoá, tự xoá, tự hạ quyền; `/admin/destinations`: thêm / sửa / xoá, lên / xuống thứ tự, chọn thành phố từ 1.215 thành phố LiteAPI (đánh dấu "Đã có"), tải ảnh (cắt 5:4, nén WEBP 800×640); Mock `/users` (GET phân trang, POST, PUT, PATCH status, DELETE), `/destinations` (POST, PUT, DELETE); seed bản 2 thêm 12 người dùng mẫu, nâng cấp không mất dữ liệu cũ |

### ⬜ Chưa làm (4), theo thứ tự nên làm

| # | Thẻ | Gộp từ thẻ cũ | Vì sao gộp |
|---|---|---|---|
| 1 | Admin (2): Dashboard, Đơn đặt phòng, Đánh giá | Admin: Dashboard · Admin: Đơn đặt phòng · Admin: Đánh giá | Dashboard tính số liệu từ chính đơn và đánh giá |
| 2 | Responsive + trạng thái + trợ năng | (giữ nguyên) | Rà soát toàn bộ sau khi đủ màn hình |
| 3 | Deploy, README, video, nộp bài | Deploy Vercel + README · Video demo + nộp bài | Cùng là bước nộp; nên **deploy thử sớm** (khung site đã xong) |
| 4 | Đưa wireframe SVG vào Figma | (giữ nguyên) | Làm tay, xen kẽ lúc nào cũng được |

### 📌 Việc lẻ còn treo

- Sửa thông tin khách (`amend`, đã thử 28/12): phải gửi trong `holder` và/hoặc `guests`, gửi phẳng thì không đổi gì; thiếu email trong `holder` thì email bị xoá trắng; **không đổi được số điện thoại người đặt** (số của khách thì được); sandbox không kiểm tra dữ liệu; response không bọc trong `data` và báo `PENDING`, nhưng `GET` thấy thay đổi ngay; đơn đã huỷ trả 400.
- Huỷ đơn: giá hoàn tiền huỷ trước hạn → `CANCELLED`, phí 0; giá không hoàn tiền → `CANCELLED_WITH_CHARGES`, phí bằng cả giá. Huỷ lần hai vẫn 200, trả lại kết quả cũ.
- Mock API có thêm 2 endpoint ngoài 24 endpoint trong báo cáo: `GET /my-reviews` và `PATCH /my-bookings/{id}/cancelled` (Mock không gọi được LiteAPI nên ghi lại lúc huỷ: không cho đánh giá đơn đã huỷ, gỡ đánh giá đã viết của đơn đó). Cập nhật bảng endpoint trong báo cáo khi rảnh.
- Đánh giá: cho viết với mọi đơn chưa huỷ (mục 7.11 báo cáo), chưa bắt phải ở xong. Muốn chặt hơn thì thêm điều kiện ngày trả phòng ≤ hôm nay.
- Quản trị (PR #12): `/admin` tạm chuyển sang `/admin/users` (redirect 307 trong `next.config.ts`); thẻ Admin (2) làm Dashboard thì bỏ redirect này.
- Xoá người dùng: Mock xoá tài khoản, phiên, đánh giá, yêu thích; **giữ** `bookingLinks` vì đơn vẫn nằm trên LiteAPI (Admin (2) liệt kê đơn từ LiteAPI vẫn thấy).
- Admin không tự khoá, tự xoá, tự đổi vai trò của mình (cả giao diện lẫn Mock chặn), để hệ thống luôn còn ít nhất một ADMIN đang đăng nhập được.
- Seed bản 2: trình duyệt đã có dữ liệu bản 1 chỉ được thêm 12 người dùng mẫu còn thiếu (theo id), đơn, đánh giá, yêu thích, điểm đến đã sửa đều giữ nguyên.
- "Thay ảnh tạm trong seed": ảnh 8 điểm đến mẫu vẫn là ảnh khách sạn LiteAPI ở thành phố đó; admin tải ảnh khác ở `/admin/destinations` khi cần (ảnh lưu dạng data URL trong localStorage).
- Mã quốc gia điểm đến cố định `VN` vì tìm kiếm và danh sách thành phố hiện chỉ lấy Việt Nam.
- Quốc tịch trong hồ sơ giờ được gửi làm `guestNationality` khi tìm giá (trang kết quả, chi tiết khách sạn); khách chưa đăng nhập dùng `VN`.
- `prebook` có lúc trả 409 (mã 2001, giá nhà cung cấp vượt giá đã khoá): checkout coi như ưu đãi hết hạn, mời chọn lại phòng.
- Thẻ Admin (2): `GET /bookings` của LiteAPI bắt buộc có `guestId` hoặc `clientReference` (đã thử 28/12), không lấy được mọi đơn một lần. Danh sách đơn của admin nên đọc từ bảng `bookingLinks` của Mock API rồi gọi `GET /bookings/{id}` từng đơn.
- Sandbox trộn dữ liệu giữa các phòng của đơn nhiều phòng (số khách, tên, ghi chú lệch phòng); vì vậy `bookingLinks` lưu thêm `occupancies`.
- Trello: bảng đã cập nhật theo 11 thẻ gộp (26/12); 21 thẻ cũ nằm trong Archived items. Trước khi nộp đổi bảng sang Public hoặc mời giảng viên.
- Wireframe đăng nhập ghi mật khẩu demo `Demo@1234` / `Admin@1234`, còn seed và trang thật dùng `User@123` / `Admin@123`: sửa wireframe cho khớp khi rảnh.
- iCloud đang tạo bản sao `… 2` trong project (thư mục `Documents` đồng bộ iCloud): nên chuyển project ra ngoài, ví dụ `~/Dev/vivu-stay`.
- ~~Báo cáo HTML trong artifact: cập nhật cột `displayName` của bảng DESTINATIONS cho khớp bản Markdown.~~ Xong 26/12, kèm trang mới "Giải thích code" trong artifact (file nguồn chỉ giữ ở máy, không commit).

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

Dán cả khối, chọn **Create 11 cards**. Thứ tự từ trên xuống là thứ tự nên làm. (Bản cũ 26 thẻ đã gộp còn 11; 4 thẻ nền tảng đã xong.)

```
Khung site + Đăng nhập
Trang chủ + Thanh tìm kiếm
Kết quả tìm kiếm + Bản đồ
Chi tiết khách sạn + Yêu thích
Checkout + đặt phòng
Khu vực của tôi: Chuyến đi, Đánh giá, Tài khoản
Admin (1): layout, Người dùng, Điểm đến
Admin (2): Dashboard, Đơn đặt phòng, Đánh giá
Responsive + trạng thái + trợ năng
Deploy, README, video, nộp bài
Đưa wireframe SVG vào Figma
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

### Khung site + Đăng nhập — `UI` `Mock`
```
app/(site)/layout.tsx: Header + Footer
Header desktop + menu Offcanvas mobile
Footer
Trang chủ tạm thay trang thử theme ở app/page.tsx
schemas/auth.ts (Zod) + components/common/FormField.tsx
Mock: /auth/register, /auth/login, /auth/logout
authSlice: user, trạng thái (token chỉ ở localStorage); tải lại trang thì khôi phục phiên bằng /auth/me
Lỗi 401 từ Mock API: đăng xuất, chuyển /login
app/(auth)/layout.tsx + LoginView, RegisterView
Trang đăng nhập: tài khoản demo + nút "Khôi phục dữ liệu mẫu" (resetDb)
hooks/useRequireAuth (nhớ trang cũ để quay lại)
UserMenu: Chuyến đi, Yêu thích, Tài khoản, Quản trị (ADMIN), Đăng xuất
Kiểm tra: email trùng báo 409, tải lại trang vẫn đăng nhập, font của toast
```

### Trang chủ + Thanh tìm kiếm — `UI` `API` `Mock`
```
lib/text.ts: bỏ dấu tiếng Việt
Ánh xạ tên có dấu ↔ tên LiteAPI (dùng displayName của điểm đến nổi bật)
DestinationAutocomplete (debounce 300 ms, dùng getCities)
DateRangeField (tối đa 30 đêm)
GuestPicker (phòng, người lớn, trẻ em + tuổi)
schemas/search.ts + searchSlice
Bấm Tìm → /search với tham số trên URL
Trang chủ: Hero + SearchBar
Điểm đến nổi bật (getDestinations), bấm vào thì tìm theo thành phố đó
liteApi: getHotels; HotelCard bản cơ bản; mục Khách sạn đánh giá cao
components/common: Skeleton, SafeImage, StarRating, ScoreBadge
```

### Kết quả tìm kiếm + Bản đồ — `UI` `API`
```
liteApi: searchRates (POST /hotels/rates)
Ghép giá với tên, ảnh từ getHotels theo hotelId
hooks/useSearchParamsState
HotelCard: thêm giá cho N đêm, nhãn huỷ miễn phí
FilterPanel: giá, sao, điểm, tiện nghi, bữa ăn, huỷ miễn phí (Offcanvas trên mobile)
SortSelect
components/common/Pagination (dùng lại ở Admin)
EmptyState; trạng thái lỗi + nút thử lại
HotelMap (Leaflet, tải bằng next/dynamic ssr:false), ghim kèm giá
Nút chuyển Danh sách / Bản đồ
```

### Chi tiết khách sạn + Yêu thích — `UI` `API` `Mock`
```
liteApi: getHotel, getReviews, giá phòng theo hotelId
HotelGallery (xem ảnh toàn màn hình)
HotelOverview, FacilityList
RoomRateTable: phòng, bữa ăn, chính sách huỷ (đổi cancelTime GMT sang giờ VN), giá
ReviewSection: đánh giá LiteAPI + Mock (GET /reviews)
Bản đồ vị trí (dùng lại HotelMap)
Thanh giá cố định ở đáy trên mobile
Mock: /wishlist (GET, POST, DELETE)
WishlistButton (hiệu ứng nảy) trên HotelCard và trang chi tiết
WishlistView (/wishlist)
Lưu đã xem gần đây + mục "Đã xem gần đây" ở trang chủ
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
Mock: POST /my-bookings (lưu liên kết đơn ↔ tài khoản)
Trang đặt thành công
Kiểm tra lại type Booking với dữ liệu thật
```

### Khu vực của tôi: Chuyến đi, Đánh giá, Tài khoản — `UI` `API` `Mock`
```
Mock: GET /my-bookings
Chuyến đi: tab Sắp tới / Đã hoàn thành / Đã huỷ
liteApi: getBooking, cancelBooking, amendBooking
components/common/ConfirmDialog (dùng lại ở Admin)
Hộp thoại huỷ kèm phí dự kiến
Form sửa thông tin khách
Mock: /reviews (POST, PUT, DELETE), chỉ người đã đặt mới đánh giá
Form đánh giá: điểm 1–10, tiêu đề, hài lòng, chưa hài lòng
Mock: PUT /me, PUT /me/password, POST /me/avatar
Trang tài khoản: sửa hồ sơ, đổi avatar (xem trước, nén ảnh), đổi mật khẩu (kiểm tra mật khẩu cũ)
```

### Admin (1): layout, Người dùng, Điểm đến — `UI` `Mock`
```
admin/layout.tsx + AdminSidebar
Chặn người không phải ADMIN (USER về trang chủ kèm thông báo)
AdminToolbar dùng chung: tìm kiếm, lọc, nút thêm
Mock: /users (GET phân trang, POST, PUT, PATCH status, DELETE)
Người dùng: tìm, phân trang, thêm / sửa trong Modal, khoá / mở khoá, đổi vai trò, xoá
Mock: /destinations (POST, PUT, DELETE)
Điểm đến: thêm / sửa / xoá, sắp xếp thứ tự, chọn thành phố từ danh sách LiteAPI
Thay ảnh tạm trong seed
```

### Admin (2): Dashboard, Đơn đặt phòng, Đánh giá — `UI` `API` `Mock`
```
liteApi: listBookings
Đơn đặt phòng: lọc trạng thái, ngày; xem chi tiết, huỷ đơn
Mock: GET /reviews/admin, PATCH /reviews/:id/visibility
Đánh giá: danh sách, tìm kiếm, ẩn / hiện, xoá
Dashboard: thẻ số liệu + biểu đồ đơn theo ngày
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

### Deploy, README, video, nộp bài — `Docs`
```
Import repo vào Vercel, thêm biến LITEAPI_KEY (nên làm thử ngay sau thẻ Khung site)
README: giới thiệu, công nghệ, cách chạy, tài khoản demo, link
Cập nhật báo cáo theo thực tế
Quay video theo kịch bản ở mục 19 báo cáo, đăng YouTube
Gửi link GitHub, web, video, Figma, Trello, báo cáo
```

## 5. Cách dùng hằng ngày

- Đầu buổi: kéo 2–3 thẻ từ `Backlog` sang `To do`.
- Đang làm thẻ nào thì kéo sang `In progress`, mỗi lúc chỉ 1 thẻ.
- Code xong, tạo Pull Request, kéo thẻ sang `Review`. Dán link PR vào thẻ.
- Merge xong, kéo sang `Done`.
- Gặp lỗi chưa sửa ngay: tạo thẻ mới nhãn `Bug` ở `Backlog`.
