import { createApi } from "@reduxjs/toolkit/query/react";
import type { City, LiteResponse } from "@/types/lite";
import { axiosBaseQuery } from "./baseQuery";
import { liteHttp } from "./http";

export const liteApi = createApi({
  reducerPath: "liteApi",
  baseQuery: axiosBaseQuery(liteHttp),
  endpoints: (build) => ({
    getCities: build.query<City[], void>({
      query: () => ({ url: "/data/cities", params: { countryCode: "VN" } }),
      transformResponse: (res: LiteResponse<City[]>) => res.data,
      keepUnusedDataFor: 60 * 60 * 24, // danh sách thành phố gần như không đổi
    }),
  }),
});

export const { useGetCitiesQuery } = liteApi;
