import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { SearchDraft } from "@/schemas/search";
import type { RootState } from "./index";

// Lần tìm gần nhất: mở lại thanh tìm kiếm ở trang khác vẫn thấy điểm đến, ngày, số khách đã chọn.
// Nguồn chính vẫn là URL của /search; slice chỉ để nhớ giữa các trang.
interface SearchState {
  draft: SearchDraft | null;
}

const initialState: SearchState = { draft: null };

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<SearchDraft>) {
      state.draft = action.payload;
    },
  },
});

export const { searchChanged } = searchSlice.actions;
export const searchReducer = searchSlice.reducer;

export const selectSearchDraft = (state: RootState) => state.search.draft;
