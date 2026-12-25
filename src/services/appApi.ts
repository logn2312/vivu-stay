import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "./baseQuery";
import { appHttp } from "./http";

// Endpoint thêm dần ở các thẻ Đăng nhập, Đánh giá, Yêu thích, Admin...
export const appApi = createApi({
  reducerPath: "appApi",
  baseQuery: axiosBaseQuery(appHttp),
  tagTypes: ["Me", "User", "Review", "Wishlist", "BookingLink", "Destination"],
  endpoints: () => ({}),
});
