import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { songsApi } from "../api/songsApi";

interface HistoryItem {
  historyId: number;
  songId: number;
  userId: number;
  listenDate: string;
  duration: number;
}

interface HistoryState {
  items: HistoryItem[];
  loading: boolean;
  error: string | null;
}

export const fetchHistory = createAsyncThunk<HistoryItem[]>(
  "history/fetchAll",
  async () => await songsApi.getAllHistory()
);

const historySlice = createSlice({
  name: "history",
  initialState: {
    items: [],
    loading: false,
    error: null,
  } as HistoryState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHistory.pending, (state) => { state.loading = true; })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? null;
      });
  },
});

export default historySlice.reducer;