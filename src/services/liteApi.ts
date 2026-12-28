import { createApi } from "@reduxjs/toolkit/query/react";
import type {
  BoardType,
  Booking,
  BookRequest,
  City,
  Hotel,
  HotelDetail,
  HotelListResponse,
  HotelRates,
  LiteResponse,
  LiteReview,
  Occupancy,
  Prebook,
  RatesResponse,
  ReviewListResponse,
} from "@/types/lite";
import { axiosBaseQuery } from "./baseQuery";
import { liteHttp } from "./http";

// Tham số GET /data/hotels mà app dùng (đã thử với sandbox ngày 28/12/2026)
export interface HotelListArgs {
  cityName?: string;
  limit?: number;
  offset?: number;
  minRating?: number; // điểm tối thiểu, thang 10
  minReviewsCount?: number;
  hotelIds?: string; // nhiều id nối bằng dấu phẩy
}

export interface HotelList {
  hotels: Hotel[];
  total: number;
}

// Tham số tìm giá theo thành phố; các giá trị cố định (VND, khách Việt Nam...) gắn trong endpoint
export interface RatesArgs {
  cityName: string;
  checkin: string;
  checkout: string;
  occupancies: Occupancy[];
  refundableRatesOnly?: boolean;
  boardType?: BoardType;
}

// Giá mọi phòng của một khách sạn (trang chi tiết)
export interface HotelRatesArgs {
  hotelId: string;
  checkin: string;
  checkout: string;
  occupancies: Occupancy[];
}

export interface ReviewArgs {
  hotelId: string;
  limit: number;
  offset: number;
}

export interface ReviewPage {
  reviews: LiteReview[];
  total: number;
}

// Một khách sạn trong kết quả tìm kiếm: thông tin + giá rẻ nhất cho cả kỳ nghỉ, mọi phòng
export interface SearchHotel {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  stars: number;
  rating: number;
  reviewCount: number;
  main_photo: string;
  thumbnail: string; // ảnh nhỏ, dùng trong popup bản đồ
  price: number;
  freeCancel: boolean; // mọi phòng của giá này đều huỷ được (RFN)
  breakfast: boolean;
}

// Ghép giá (data) với thông tin khách sạn (hotels) theo hotelId; mỗi khách sạn lấy gói giá rẻ nhất
export function toSearchHotels(res: RatesResponse): SearchHotel[] {
  const info = new Map((res.hotels ?? []).map((h) => [h.id, h]));
  return (res.data ?? []).flatMap(({ hotelId, roomTypes }) => {
    const hotel = info.get(hotelId);
    const offer = [...roomTypes].sort((a, b) => a.offerRetailRate.amount - b.offerRetailRate.amount)[0];
    if (!hotel || !offer) return [];
    return [
      {
        id: hotel.id,
        name: hotel.name,
        address: hotel.address,
        city: hotel.city_name,
        latitude: hotel.latitude,
        longitude: hotel.longitude,
        stars: hotel.stars,
        rating: hotel.rating,
        reviewCount: hotel.review_count,
        main_photo: hotel.main_photo,
        thumbnail: hotel.thumbnail,
        // Nhiều phòng: offerRetailRate đã là tổng của mọi phòng
        price: offer.offerRetailRate.amount,
        freeCancel: offer.rates.every((r) => r.cancellationPolicies?.refundableTag === "RFN"),
        breakfast: offer.rates.every((r) => r.boardType !== "RO"),
      },
    ];
  });
}

const DAY = 60 * 60 * 24;

export const liteApi = createApi({
  reducerPath: "liteApi",
  baseQuery: axiosBaseQuery(liteHttp),
  tagTypes: ["Booking"],
  endpoints: (build) => ({
    getCities: build.query<City[], void>({
      query: () => ({ url: "/data/cities", params: { countryCode: "VN" } }),
      transformResponse: (res: LiteResponse<City[]>) => res.data,
      keepUnusedDataFor: DAY, // danh sách thành phố gần như không đổi
    }),
    // Dữ liệu tĩnh khách sạn (tên, ảnh, sao, điểm); giá phòng lấy ở endpoint khác
    getHotels: build.query<HotelList, HotelListArgs>({
      query: (args) => ({ url: "/data/hotels", params: { countryCode: "VN", ...args } }),
      // Không có kết quả thì LiteAPI trả data rỗng (có khi thiếu hẳn), ép về mảng cho chắc
      transformResponse: (res: HotelListResponse) => ({ hotels: res.data ?? [], total: res.total ?? 0 }),
      keepUnusedDataFor: 60 * 60,
    }),
    // Giá phòng theo thành phố, ngày, số khách. POST nên proxy không cache; RTK Query giữ 10 phút
    searchRates: build.query<SearchHotel[], RatesArgs>({
      query: (args) => ({
        url: "/hotels/rates",
        method: "POST",
        data: {
          countryCode: "VN",
          currency: "VND",
          guestNationality: "VN",
          maxRatesPerHotel: 1, // giá rẻ nhất mỗi khách sạn: ~160 khách sạn, ~600 KB thay vì ~40 khách sạn, 3,4 MB
          timeout: 8,
          ...args,
        },
      }),
      // Không còn phòng (mã 2001) thì LiteAPI vẫn trả 200: coi là danh sách rỗng
      transformResponse: (res: RatesResponse) => toSearchHotels(res),
      keepUnusedDataFor: 10 * 60,
    }),

    // ===== Trang chi tiết =====
    // Mã sai hoặc không có: LiteAPI trả 400 (mã 4002 / 4015), giao diện coi là "không tìm thấy"
    getHotel: build.query<HotelDetail, string>({
      query: (hotelId) => ({ url: "/data/hotel", params: { hotelId } }),
      transformResponse: (res: LiteResponse<HotelDetail>) => res.data,
      keepUnusedDataFor: 60 * 60,
    }),
    // roomMapping: mỗi giá có mappedRoomId để ghép với phòng của getHotel (ảnh, giường, diện tích).
    // Đã thử 28/12/2026: response nhẹ hơn ~4 lần (77 KB thay vì 311 KB) vì bỏ các giá không ghép được phòng
    getHotelRates: build.query<HotelRates | null, HotelRatesArgs>({
      query: ({ hotelId, ...args }) => ({
        url: "/hotels/rates",
        method: "POST",
        data: { hotelIds: [hotelId], countryCode: "VN", currency: "VND", guestNationality: "VN", roomMapping: true, timeout: 8, ...args },
      }),
      // Hết phòng: HTTP 200 kèm error 2001, không có data → null
      transformResponse: (res: RatesResponse) => res.data?.[0] ?? null,
      keepUnusedDataFor: 5 * 60,
    }),
    getReviews: build.query<ReviewPage, ReviewArgs>({
      query: (params) => ({ url: "/data/reviews", params }),
      transformResponse: (res: ReviewListResponse) => ({ reviews: res.data ?? [], total: res.total ?? 0 }),
      keepUnusedDataFor: 60 * 60,
    }),

    // ===== Đặt phòng (host book.liteapi.travel, proxy chọn host theo đường dẫn) =====
    // Giữ giá: xác nhận giá cuối cùng của offerId vừa chọn. Là POST nhưng chỉ "đọc" giá, không tạo gì,
    // nên viết thành query: RTK Query gộp hai lần gọi cùng offerId (React StrictMode chạy effect hai lần)
    prebook: build.query<Prebook, string>({
      query: (offerId) => ({ url: "/rates/prebook", method: "POST", data: { offerId, usePaymentSdk: false } }),
      transformResponse: (res: LiteResponse<Prebook>) => res.data,
      keepUnusedDataFor: 5 * 60, // giá giữ được trong thời gian ngắn; quay lại sau lâu hơn thì giữ giá lại
    }),
    // Đặt phòng: mutation vì tạo dữ liệu mới. Mất khoảng 4 giây ở sandbox
    book: build.mutation<Booking, BookRequest>({
      query: (body) => ({ url: "/rates/book", method: "POST", data: body }),
      transformResponse: (res: LiteResponse<Booking>) => res.data,
    }),
    // Tra đơn theo clientReference: dùng khi đặt lại bị báo trùng (4005), tức lần trước đã thành công
    // nhưng phản hồi không về tới trình duyệt (mất mạng, quá thời gian chờ)
    findBookingByReference: build.query<Booking | null, string>({
      query: (clientReference) => ({ url: "/bookings", params: { clientReference } }),
      transformResponse: (res: LiteResponse<Booking[]>) => res.data?.[0] ?? null,
      keepUnusedDataFor: 0,
    }),
    getBooking: build.query<Booking, string>({
      query: (bookingId) => ({ url: `/bookings/${encodeURIComponent(bookingId)}` }),
      transformResponse: (res: LiteResponse<Booking>) => res.data,
      providesTags: (_result, _error, bookingId) => [{ type: "Booking", id: bookingId }],
      keepUnusedDataFor: 60,
    }),
  }),
});

export const {
  useGetCitiesQuery,
  useGetHotelsQuery,
  useSearchRatesQuery,
  useGetHotelQuery,
  useGetHotelRatesQuery,
  useGetReviewsQuery,
  usePrebookQuery,
  useBookMutation,
  useLazyFindBookingByReferenceQuery,
  useGetBookingQuery,
} = liteApi;
