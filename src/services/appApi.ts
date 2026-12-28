import { createAction } from "@reduxjs/toolkit";
import { createApi } from "@reduxjs/toolkit/query/react";
import type { ChangePasswordBody, ProfileValues } from "@/schemas/account";
import type { DestinationUpdate, DestinationValues, UserCreateValues, UsersQuery, UserUpdateValues } from "@/schemas/admin";
import type { LoginInput, RegisterBody } from "@/schemas/auth";
import type { BookingLinkBody } from "@/schemas/booking";
import type { ReviewBody, ReviewValues } from "@/schemas/review";
import type {
  ApiResponse,
  BookingLink,
  Destination,
  LoginResponse,
  Paginated,
  PublicReview,
  Review,
  User,
  UserStatus,
  WishlistItem,
} from "@/types/app";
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

    // ===== Tài khoản: authSlice nghe matchFulfilled để header đổi tên, ảnh ngay =====
    updateProfile: build.mutation<User, ProfileValues>({
      query: (body) => ({ url: "/me", method: "PUT", data: body }),
      transformResponse: (res: ApiResponse<User>) => res.content,
    }),
    updateAvatar: build.mutation<User, string>({
      query: (avatar) => ({ url: "/me/avatar", method: "POST", data: { avatar } }), // "" = xoá ảnh
      transformResponse: (res: ApiResponse<User>) => res.content,
    }),
    changePassword: build.mutation<null, ChangePasswordBody>({
      query: (body) => ({ url: "/me/password", method: "PUT", data: body }),
    }),

    // ===== Điểm đến =====
    getDestinations: build.query<Destination[], void>({
      query: () => ({ url: "/destinations" }),
      transformResponse: (res: ApiResponse<Destination[]>) => res.content,
      providesTags: ["Destination"],
    }),
    // Admin: thêm, sửa, chuyển vị trí, xoá. Làm mới danh sách ở trang chủ và trang quản trị
    createDestination: build.mutation<Destination, DestinationValues>({
      query: (body) => ({ url: "/destinations", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<Destination>) => res.content,
      invalidatesTags: ["Destination"],
    }),
    updateDestination: build.mutation<Destination, { id: string; body: DestinationUpdate }>({
      query: ({ id, body }) => ({ url: `/destinations/${encodeURIComponent(id)}`, method: "PUT", data: body }),
      transformResponse: (res: ApiResponse<Destination>) => res.content,
      invalidatesTags: ["Destination"],
    }),
    deleteDestination: build.mutation<null, string>({
      query: (id) => ({ url: `/destinations/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: ["Destination"],
    }),

    // ===== Admin: người dùng =====
    getUsers: build.query<Paginated<User>, UsersQuery>({
      query: (params) => ({ url: "/users", params }),
      transformResponse: (res: ApiResponse<Paginated<User>>) => res.content,
      providesTags: [{ type: "User", id: "LIST" }],
    }),
    createUser: build.mutation<User, UserCreateValues>({
      query: (body) => ({ url: "/users", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<User>) => res.content,
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    // Đổi tên thì tên người viết ở các đánh giá cũng đổi, nên làm mới cả đánh giá
    updateUser: build.mutation<User, { id: string; body: UserUpdateValues }>({
      query: ({ id, body }) => ({ url: `/users/${encodeURIComponent(id)}`, method: "PUT", data: body }),
      transformResponse: (res: ApiResponse<User>) => res.content,
      invalidatesTags: [{ type: "User", id: "LIST" }, "Review"],
    }),
    setUserStatus: build.mutation<User, { id: string; status: UserStatus }>({
      query: ({ id, status }) => ({ url: `/users/${encodeURIComponent(id)}/status`, method: "PATCH", data: { status } }),
      transformResponse: (res: ApiResponse<User>) => res.content,
      invalidatesTags: [{ type: "User", id: "LIST" }],
    }),
    // Xoá tài khoản thì Mock API xoá luôn đánh giá của người đó
    deleteUser: build.mutation<null, string>({
      query: (id) => ({ url: `/users/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: [{ type: "User", id: "LIST" }, "Review"],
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
      // Mock API gỡ luôn đánh giá của đơn đã huỷ nên làm mới cả đánh giá
      invalidatesTags: (result) => ["BookingLink", { type: "Review", id: "MINE" }, ...(result ? [{ type: "Review" as const, id: result.hotelId }] : [])],
    }),
    // Ghi lại là đơn đã huỷ (sau khi LiteAPI huỷ xong): Mock API không cho đánh giá đơn đã huỷ
    markBookingCancelled: build.mutation<BookingLink, string>({
      query: (bookingId) => ({ url: `/my-bookings/${encodeURIComponent(bookingId)}/cancelled`, method: "PATCH" }),
      transformResponse: (res: ApiResponse<BookingLink>) => res.content,
      // Mock API gỡ luôn đánh giá của đơn đã huỷ nên làm mới cả đánh giá
      invalidatesTags: (result) => ["BookingLink", { type: "Review", id: "MINE" }, ...(result ? [{ type: "Review" as const, id: result.hotelId }] : [])],
    }),

    // ===== Đánh giá =====
    getHotelReviews: build.query<PublicReview[], string>({
      query: (hotelId) => ({ url: "/reviews", params: { hotelId } }),
      transformResponse: (res: ApiResponse<PublicReview[]>) => res.content,
      providesTags: (_result, _error, hotelId) => [{ type: "Review", id: hotelId }],
    }),
    getMyReviews: build.query<Review[], void>({
      query: () => ({ url: "/my-reviews" }),
      transformResponse: (res: ApiResponse<Review[]>) => res.content,
      providesTags: [{ type: "Review", id: "MINE" }],
    }),
    // Viết / sửa / xoá: làm mới đánh giá của mình và đánh giá ở trang khách sạn đó
    createReview: build.mutation<Review, ReviewBody>({
      query: (body) => ({ url: "/reviews", method: "POST", data: body }),
      transformResponse: (res: ApiResponse<Review>) => res.content,
      invalidatesTags: (result) => [{ type: "Review", id: "MINE" }, ...(result ? [{ type: "Review" as const, id: result.hotelId }] : [])],
    }),
    updateReview: build.mutation<Review, { id: string; body: ReviewValues }>({
      query: ({ id, body }) => ({ url: `/reviews/${encodeURIComponent(id)}`, method: "PUT", data: body }),
      transformResponse: (res: ApiResponse<Review>) => res.content,
      invalidatesTags: (result) => [{ type: "Review", id: "MINE" }, ...(result ? [{ type: "Review" as const, id: result.hotelId }] : [])],
    }),
    deleteReview: build.mutation<null, { id: string; hotelId: string }>({
      query: ({ id }) => ({ url: `/reviews/${encodeURIComponent(id)}`, method: "DELETE" }),
      invalidatesTags: (_result, _error, { hotelId }) => [{ type: "Review", id: "MINE" }, { type: "Review", id: hotelId }],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useGetMeQuery,
  useUpdateProfileMutation,
  useUpdateAvatarMutation,
  useChangePasswordMutation,
  useGetDestinationsQuery,
  useCreateDestinationMutation,
  useUpdateDestinationMutation,
  useDeleteDestinationMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useSetUserStatusMutation,
  useDeleteUserMutation,
  useGetWishlistQuery,
  useAddToWishlistMutation,
  useRemoveFromWishlistMutation,
  useGetHotelReviewsQuery,
  useGetMyBookingsQuery,
  useSaveMyBookingMutation,
  useMarkBookingCancelledMutation,
  useGetMyReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = appApi;
