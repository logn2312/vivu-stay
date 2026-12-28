import { createSlice, isAnyOf } from "@reduxjs/toolkit";
import { appApi, sessionExpired } from "@/services/appApi";
import type { User } from "@/types/app";
import type { RootState } from "./index";

// checking:      vừa mở trang, chưa biết đã đăng nhập chưa (server luôn ở trạng thái này)
// authenticated: đã đăng nhập
// guest:         chưa đăng nhập, hoặc phiên vừa hết hạn
// loggedOut:     vừa tự bấm Đăng xuất (trang cần đăng nhập sẽ về trang chủ thay vì /login)
export type AuthStatus = "checking" | "authenticated" | "guest" | "loggedOut";

interface AuthState {
  user: User | null;
  status: AuthStatus;
}

const initialState: AuthState = { user: null, status: "checking" };

// Token không nằm ở đây: nó ở localStorage (services/token.ts), interceptor đọc từ đó.
// Giữ thêm một bản trong Redux sẽ thành hai nguồn dữ liệu phải đồng bộ với nhau.
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    noSession(state) {
      state.user = null;
      state.status = "guest";
    },
    loggedOut(state) {
      state.user = null;
      state.status = "loggedOut";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sessionExpired, (state) => {
        state.user = null;
        state.status = "guest";
      })
      .addMatcher(
        isAnyOf(
          appApi.endpoints.login.matchFulfilled,
          appApi.endpoints.register.matchFulfilled,
        ),
        (state, { payload }) => {
          state.user = payload.user;
          state.status = "authenticated";
        },
      )
      // Sửa hồ sơ, đổi ảnh: header và menu đọc user từ đây nên đổi theo ngay
      .addMatcher(
        isAnyOf(appApi.endpoints.updateProfile.matchFulfilled, appApi.endpoints.updateAvatar.matchFulfilled),
        (state, { payload }) => {
          state.user = payload;
        },
      )
      // Admin sửa chính tài khoản mình ở trang quản trị: header cũng đổi theo
      .addMatcher(appApi.endpoints.updateUser.matchFulfilled, (state, { payload }) => {
        if (state.user?.id === payload.id) state.user = payload;
      })
      .addMatcher(appApi.endpoints.getMe.matchFulfilled, (state, { payload }) => {
        state.user = payload;
        state.status = "authenticated";
      })
      .addMatcher(appApi.endpoints.getMe.matchRejected, (state, action) => {
        // condition = true: request bị bỏ qua vì đã có cache, không phải lỗi thật
        if (action.meta.condition) return;
        state.user = null;
        state.status = "guest";
      });
  },
});

export const { noSession, loggedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectAuth = (state: RootState) => state.auth;
