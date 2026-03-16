import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { songsApi } from "../api/songsApi";

interface Song {
  songId: number;
  title: string;
  artistName: string;
  genre: string;
  audioUrl: string;
}

interface RecommendationsState {
  aiSongs: Song[];
  nowSongs: Song[];
  historySongs: Song[];
  loading: boolean;
  error: string | null;
}

export const fetchAIRecommendations = createAsyncThunk<Song[], string>(
  "recommendations/fetchAI",
  async (userId) => await songsApi.getAIRecommendations(userId)
);

export const fetchTimeBasedRecommendations = createAsyncThunk<Song[], string>(
  "recommendations/fetchNow",
  async (userId) => await songsApi.getTimeBasedRecommendations(userId)
);

export const fetchHistory = createAsyncThunk<Song[], { userId: string; allSongs: Song[] }>(
  "recommendations/fetchHistory",
  async ({ userId, allSongs }) => {
    const history = await songsApi.getAllHistory();
    const myHistory = history.filter((h: any) => h.userId === parseInt(userId));
    const songIds = [...new Set(myHistory.map((h: any) => h.songId))];
    return allSongs.filter((s) => songIds.includes(s.songId));
  }
);

const recommendationsSlice = createSlice({
  name: "recommendations",
  initialState: {
    aiSongs: [],
    nowSongs: [],
    historySongs: [],
    loading: false,
    error: null,
  } as RecommendationsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAIRecommendations.pending, (state) => { state.loading = true; })
      .addCase(fetchAIRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.aiSongs = action.payload;
      })
      .addCase(fetchTimeBasedRecommendations.pending, (state) => { state.loading = true; })
      .addCase(fetchTimeBasedRecommendations.fulfilled, (state, action) => {
        state.loading = false;
        state.nowSongs = action.payload;
      })
      .addCase(fetchHistory.pending, (state) => { state.loading = true; })
      .addCase(fetchHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.historySongs = action.payload;
      });
  },
});

export default recommendationsSlice.reducer;