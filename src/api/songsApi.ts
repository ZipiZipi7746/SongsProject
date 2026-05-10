import axios from "axios";

const BASE_URL = "/api";
const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Song {
  songId: number;
  title: string;
  artistName: string;
  genre: string;
  audioUrl: string;
  lyricsSummary?: string;
  releaseDate?: string;
}

export const songsApi = {
  // Auth
  login: async (email: string, password: string) => {
    try {
      const res = await api.post("/Auth/login", { email, password });
      return res.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: string } };
      const message = err.response?.data || "אימייל או סיסמה שגויים";
      throw new Error(message);
    }
  },

  register: async (username: string, email: string, password: string) => {
    try {
      const res = await api.post("/Auth/register", { username, email, password });
      return res.data;
    } catch (error: unknown) {
      const err = error as { response?: { data?: string } };
      const message = err.response?.data || "שגיאה בהרשמה";
      throw new Error(message);
    }
  },

  // Songs
  getAllSongs: async (): Promise<Song[]> => {
    const res = await api.get("/Songs");
    return res.data;
  },

  getSongById: async (id: number): Promise<Song> => {
    const res = await api.get(`/Songs/${id}`);
    return res.data;
  },

uploadSong: async (audioFile: File, artistName: string): Promise<Song> => {
  try {
    const formData = new FormData();
    formData.append("audioFile", audioFile);
    formData.append("artistName", artistName);
    const res = await api.post("/Songs/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error: unknown) {
    const err = error as { response?: { data?: string } };
    const message = err.response?.data || "שגיאה בהעלאת השיר";
    throw new Error(message);
  }
},

  deleteSong: async (id: number): Promise<void> => {
    await api.delete(`/Songs/${id}`);
  },

  updateSong: async (id: number, fields: Record<string, string>): Promise<Song> => {
    const res = await api.patch(`/Songs/${id}`, fields);
    return res.data;
  },

  // History
  getAllHistory: async () => {
    const res = await api.get("/ListeningHistory");
    return res.data;
  },

  addHistory: async (songId: number, userId: string, duration: number) => {
    const res = await api.post("/ListeningHistory", {
      songId,
      userId: parseInt(userId),
      duration,
    });
    return res.data;
  },

  // Recommendations
  getAIRecommendations: async (userId: string): Promise<Song[]> => {
    const res = await api.get(`/Recommendations/generate/${userId}`);
    return res.data;
  },

  getTimeBasedRecommendations: async (userId: string): Promise<Song[]> => {
    const res = await api.get(`/Recommendations/now/${userId}`);
    return res.data;
  },

  getSavedRecommendations: async (userId: string): Promise<Song[]> => {
    const res = await api.get(`/Recommendations/saved/${userId}`);
    return res.data;
  },
};