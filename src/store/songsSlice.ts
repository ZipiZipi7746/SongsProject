import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { songsApi, Song } from "../api/songsApi";

interface SongsState {
  items: Song[];
  loading: boolean;
  error: string | null;
}

interface UploadSongArgs {
  audioFile: File;
  artistName: string;
}

interface UpdateSongArgs {
  id: number;
  fields: Record<string, string>;
}

export const fetchSongs = createAsyncThunk<Song[], void>(
  "songs/fetchAll",
  async () => await songsApi.getAllSongs()
);

export const addSong = createAsyncThunk<Song, UploadSongArgs>(
  "songs/add",
  async (song) => await songsApi.uploadSong(song.audioFile, song.artistName)
);

export const deleteSong = createAsyncThunk<number, number>(
  "songs/delete",
  async (id) => {
    await songsApi.deleteSong(id);
    return id;
  }
);

export const updateSong = createAsyncThunk<Song, UpdateSongArgs>(
  "songs/update",
  async ({ id, fields }) => await songsApi.updateSong(id, fields)
);

const songsSlice = createSlice({
  name: "songs",
  initialState: {
    items: [],
    loading: false,
    error: null,
  } as SongsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSongs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSongs.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchSongs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? null;
      })
      .addCase(deleteSong.fulfilled, (state, action) => {
        state.items = state.items.filter(s => s.songId !== action.payload);
      })
      .addCase(updateSong.fulfilled, (state, action) => {
        const index = state.items.findIndex(s => s.songId === action.payload.songId);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(addSong.fulfilled, (state, action) => {
        state.items.push(action.payload);
      });
  },
});

export default songsSlice.reducer;