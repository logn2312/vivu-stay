import type { BaseQueryFn } from "@reduxjs/toolkit/query";
import type { AxiosInstance, AxiosRequestConfig } from "axios";
import type { AppError } from "@/types/app";
import { toAppError } from "./http";

export interface RequestArgs {
  url: string;
  method?: AxiosRequestConfig["method"];
  data?: unknown;
  params?: AxiosRequestConfig["params"];
}

// Cho RTK Query gọi qua Axios thay vì fetch, để dùng chung interceptor
export function axiosBaseQuery(http: AxiosInstance): BaseQueryFn<RequestArgs, unknown, AppError> {
  return async ({ url, method = "GET", data, params }, { signal }) => {
    try {
      const res = await http.request({ url, method, data, params, signal });
      return { data: res.data };
    } catch (error) {
      return { error: toAppError(error) };
    }
  };
}
