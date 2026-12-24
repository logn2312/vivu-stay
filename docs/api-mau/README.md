# Dữ liệu mẫu LiteAPI

Phản hồi thật từ LiteAPI sandbox ngày 24/12/2026 (khách sạn ở Đà Nẵng, 2 đêm, 2 người lớn, VND), đã rút gọn: mỗi mảng giữ 1–3 phần tử, chuỗi dài cắt bằng `…`, tên người đánh giá thay bằng "Khách 1", "Khách 2".

| File | Endpoint |
|---|---|
| `data-hotels.json` | `GET /data/hotels?countryCode=VN&cityName=Da Nang` |
| `data-hotels-rong.json` | Như trên nhưng không có kết quả: `hotelIds` là chuỗi rỗng, không phải mảng |
| `data-hotel.json` | `GET /data/hotel?hotelId=` |
| `data-reviews.json` | `GET /data/reviews?hotelId=` |
| `data-cities.json` | `GET /data/cities?countryCode=VN` |
| `hotels-rates.json` | `POST /hotels/rates` |
| `rates-prebook.json` | `POST /rates/prebook` |
| `loi.json` | Phản hồi lỗi (HTTP 400) |

Chưa có mẫu cho `POST /rates/book` và `/bookings`: lấy ở thẻ "Checkout + đặt phòng".
