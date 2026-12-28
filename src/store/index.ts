import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { appApi } from "@/services/appApi";
import { liteApi } from "@/services/liteApi";
import { authReducer } from "./authSlice";
import { checkoutReducer } from "./checkoutSlice";
import { searchReducer } from "./searchSlice";

// Ghép reducer một lần khi nạp file: combineReducers gọi Math.random(),
// gọi trong lúc render thì Next không prerender được trang
const rootReducer = combineReducers({
  auth: authReducer,
  search: searchReducer,
  checkout: checkoutReducer,
  [liteApi.reducerPath]: liteApi.reducer,
  [appApi.reducerPath]: appApi.reducer,
});

// Tạo store bằng hàm để mỗi lần render trên server có store riêng, không dùng chung giữa người dùng
export function makeStore() {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault().concat(liteApi.middleware, appApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
