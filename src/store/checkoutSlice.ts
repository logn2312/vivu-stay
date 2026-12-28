import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./index";

// Lựa chọn lúc bấm "Đặt ngay": để so với giá giữ được (prebook) và hiện "Giá lúc chọn → Giá mới".
// Tải lại trang thì mất (Redux nằm trong bộ nhớ); khi đó chỉ dựa vào cờ thay đổi của LiteAPI.
export interface SelectedOffer {
  offerId: string;
  hotelId: string;
  price: number;
  boardType: string;
  refundable: boolean;
}

interface CheckoutState {
  selected: SelectedOffer | null;
  // Mã chống đặt trùng, mỗi lần giữ giá một mã. Nằm trong store (không phải useRef) để còn nguyên khi component
  // bị dựng lại: bấm "Xác nhận" lần hai hay thử lại sau lỗi mạng luôn gửi cùng mã, LiteAPI sẽ chặn đơn thứ hai
  clientReferences: Record<string, string>; // prebookId → clientReference
  booked: Record<string, string>; // prebookId → bookingId: bấm Quay lại về trang đặt phòng thì báo "đã đặt", không cho đặt lại
  confirmedBookingId: string | null; // đơn vừa đặt xong: trang chi tiết đơn hiện lời chúc mừng
}

const initialState: CheckoutState = { selected: null, clientReferences: {}, booked: {}, confirmedBookingId: null };

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    offerSelected(state, action: PayloadAction<SelectedOffer>) {
      state.selected = action.payload;
    },
    checkoutStarted: {
      // Reducer phải là hàm thuần (cùng đầu vào → cùng kết quả), nên tạo mã ngẫu nhiên ở prepare, trước khi vào reducer
      prepare: (prebookId: string) => ({ payload: { prebookId, clientReference: `vivu-${nanoid(16)}` } }),
      reducer(state, action: PayloadAction<{ prebookId: string; clientReference: string }>) {
        const { prebookId, clientReference } = action.payload;
        state.clientReferences[prebookId] ??= clientReference; // đã có mã thì giữ mã cũ
      },
    },
    bookingConfirmed(state, action: PayloadAction<{ prebookId: string; bookingId: string }>) {
      state.booked[action.payload.prebookId] = action.payload.bookingId;
      state.confirmedBookingId = action.payload.bookingId;
      state.selected = null;
    },
  },
});

export const { offerSelected, checkoutStarted, bookingConfirmed } = checkoutSlice.actions;
export const checkoutReducer = checkoutSlice.reducer;

export const selectSelectedOffer = (state: RootState) => state.checkout.selected;
export const selectClientReference = (prebookId: string | undefined) => (state: RootState) =>
  prebookId ? state.checkout.clientReferences[prebookId] : undefined;
export const selectBookedId = (prebookId: string | undefined) => (state: RootState) =>
  prebookId ? state.checkout.booked[prebookId] : undefined;
export const selectConfirmedBookingId = (state: RootState) => state.checkout.confirmedBookingId;
