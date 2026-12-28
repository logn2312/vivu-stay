import { createAction } from "@reduxjs/toolkit";
import { createApi } from "@reduxjs/toolkit/query/react";
import type { LoginInput, RegisterBody } from "@/schemas/auth";
import type { ApiResponse, Destination, LoginResponse, User } from "@/types/app";
import { axiosBaseQuery } from "./baseQuery";
import { appHttp } from "./http";
import { clearToken, getToken, setToken } from "./token";

// Phát ra khi Mock API trả 401 dù đang có token: phiên đã hết hạn hoặc bị xoá.
// authSlice nghe action này để chuyển về trạng thái chưa đăng nhập.
export const sessionExpired = createAction("auth/sessionExpired");

const baseQuery = axiosBaseQuery(appHttp);

const appBaseQuery: typeof baseQuery = async (args, api, extraOptions) => {
  const hadToken = getToken() !== null;
  const result = await baseQuery(args, api, extraOptions);
  if (result.error?.status === 401 && hadToken) {
    clearToken();
    api.dispatch(sessionExpired());
  }
  return result;
};

// Lưu token ngay khi đăng nhập/đăng ký thành công, request sau tự gắn vào header
async function saveToken(_: unknown, { queryFulfilled }: { queryFulfilled: Promise<{ data: LoginResponse }> }) {
  try {
    const { data } = await queryFulfilled;
    setToken(data.accessToken);
  } catch {
    // Lỗi đã được form hiển thị, ở đây không cần làm gì
  }
}

export const appApi = createApi({
  reducerPath: "appApi",
  baseQuery: appBaseQuery,
  tagTypes: ["Me", "User", "Review", "Wishlist", "BookingLink", "Destination"],
  endpoints: (build) => ({
    // ===== Auth =====
    login: build.mutation<LoginResponse, LoginInput>({
      query: (body) => ({ url: "/auth/login", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<LoginResponse>) => res.content,
      onQueryStarted: saveToken,
    }),
    register: build.mutation<LoginResponse, RegisterBody>({
      query: (body) => ({ url: "/auth/register", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<LoginResponse>) => res.content,
      onQueryStarted: saveToken,
    }),
    logout: build.mutation<null, void>({
      query: () => ({ url: "/auth/logout", method: "POST" }),
    }),
    getMe: build.query<User, void>({
      query: () => ({ url: "/auth/me" }),
      transformResponse: (res: ApiResponse<User>) => res.content,
      providesTags: ["Me"],
    }),

    // ===== Điểm đến =====
    getDestinations: build.query<Destination[], void>({
      query: () => ({ url: "/destinations" }),
      transformResponse: (res: ApiResponse<Destination[]>) => res.content,
      providesTags: ["Destination"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useGetDestinationsQuery,
} = appApi;
