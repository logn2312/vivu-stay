import { createApi } from "@reduxjs/toolkit/query/react";
import type { BoardType, City, Hotel, HotelListResponse, LiteResponse, Occupancy, RatesResponse } from "@/types/lite";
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
  }),
});

export const { useGetCitiesQuery, useGetHotelsQuery, useSearchRatesQuery } = liteApi;
