import { createAction } from "@reduxjs/toolkit";
import { createApi } from "@reduxjs/toolkit/query/react";
import type { LoginInput, RegisterBody } from "@/schemas/auth";
import type { BookingLinkBody } from "@/schemas/booking";
import type { ApiResponse, BookingLink, Destination, LoginResponse, PublicReview, User, WishlistItem } from "@/types/app";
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
      invalidatesTags: ["Wishlist", "BookingLink"], // phiên trước hết hạn rồi đăng nhập tài khoản khác: không giữ danh sách cũ
    }),
    register: build.mutation<LoginResponse, RegisterBody>({
      query: (body) => ({ url: "/auth/register", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<LoginResponse>) => res.content,
      onQueryStarted: saveToken,
      invalidatesTags: ["Wishlist", "BookingLink"], // phiên trước hết hạn rồi đăng nhập tài khoản khác: không giữ danh sách cũ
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

    // ===== Yêu thích =====
    getWishlist: build.query<WishlistItem[], void>({
      query: () => ({ url: "/wishlist" }),
      transformResponse: (res: ApiResponse<WishlistItem[]>) => res.content,
      providesTags: ["Wishlist"],
    }),
    // Cập nhật lạc quan (optimistic update): tim đổi màu ngay khi bấm, không chờ 300–600 ms.
    // Mock API báo lỗi thì hoàn tác (patch.undo) và để nơi gọi hiện thông báo.
    addToWishlist: build.mutation<WishlistItem, string>({
      query: (hotelId) => ({ url: "/wishlist", method: "POST", data: { hotelId } }),
      transformResponse: (res: ApiResponse<WishlistItem>) => res.content,
      async onQueryStarted(hotelId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          appApi.util.updateQueryData("getWishlist", undefined, (draft) => {
            if (!draft.some((w) => w.hotelId === hotelId)) draft.unshift({ userId: "", hotelId, createdAt: new Date().toISOString() });
          }),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Wishlist"], // xong thì tải lại bản thật từ Mock API
    }),
    removeFromWishlist: build.mutation<null, string>({
      query: (hotelId) => ({ url: `/wishlist/${encodeURIComponent(hotelId)}`, method: "DELETE" }),
      async onQueryStarted(hotelId, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          appApi.util.updateQueryData("getWishlist", undefined, (draft) => draft.filter((w) => w.hotelId !== hotelId)),
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
      invalidatesTags: ["Wishlist"],
    }),

    // ===== Đơn của tôi: liên kết đơn LiteAPI ↔ tài khoản =====
    getMyBookings: build.query<BookingLink[], void>({
      query: () => ({ url: "/my-bookings" }),
      transformResponse: (res: ApiResponse<BookingLink[]>) => res.content,
      providesTags: ["BookingLink"],
    }),
    saveMyBooking: build.mutation<BookingLink, BookingLinkBody>({
      query: (body) => ({ url: "/my-bookings", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<BookingLink>) => res.content,
      invalidatesTags: ["BookingLink"],
    }),

    // ===== Đánh giá =====
    getHotelReviews: build.query<PublicReview[], string>({
      query: (hotelId) => ({ url: "/reviews", params: { hotelId } }),
      transformResponse: (res: ApiResponse<PublicReview[]>) => res.content,
      providesTags: (_result, _error, hotelId) => [{ type: "Review", id: hotelId }],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useGetDestinationsQuery,
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useGetHotelReviewsQuery,
  useGetMyBookingsQuery,
  useSaveMyBookingMutation,
} = appApi;
