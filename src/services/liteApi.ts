import { createApi } from "@reduxjs/toolkit/query/react";
import type { City, Hotel, HotelListResponse, LiteResponse } from "@/types/lite";
import { axiosBaseQuery } from "./baseQuery";
import { liteHttp } from "./http";

// Tham số GET /data/hotels mà app dùng (đã thử với sandbox ngày 28/12/2026)
export interface HotelListArgs {
  cityName?: string;
  limit?: number;
  offset?: number;
  minRating?: number; // điểm tối thiểu, thang 10
  minReviewsCount?: number;
}

export interface HotelList {
  hotels: Hotel[];
  total: number;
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
  }),
});

export const { useGetCitiesQuery, useGetHotelsQuery } = liteApi;
