import { createApi } from "@reduxjs/toolkit/query/react";
import type { ApiResponse, Destination } from "@/types/app";
import { axiosBaseQuery } from "./baseQuery";
import { appHttp } from "./http";

// Endpoint thêm dần ở các thẻ Đăng nhập, Đánh giá, Yêu thích, Admin...
export const appApi = createApi({
  reducerPath: "appApi",
  baseQuery: axiosBaseQuery(appHttp),
  tagTypes: ["Me", "User", "Review", "Wishlist", "BookingLink", "Destination"],
  endpoints: (build) => ({
    getDestinations: build.query<Destination[], void>({
      query: () => ({ url: "/destinations" }),
      transformResponse: (res: ApiResponse<Destination[]>) => res.content,
      providesTags: ["Destination"],
    }),
  }),
});

export const { useGetDestinationsQuery } = appApi;
