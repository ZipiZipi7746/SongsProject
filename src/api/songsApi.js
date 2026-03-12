const BASE_URL = "http://localhost:5219/api";

const getToken = () => sessionStorage.getItem("token");

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

export const songsApi = {
  // Auth
  login: async (email, password) => {
    const res = await fetch(`${BASE_URL}/Auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) throw new Error("אימייל או סיסמה שגויים");
    return res.json();
  },

  register: async (username, email, password) => {
    const res = await fetch(`${BASE_URL}/Auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });
    if (!res.ok) throw new Error("שגיאה בהרשמה");
    return res.json();
  },

  // Songs
  getAllSongs: async () => {
    const res = await fetch(`${BASE_URL}/Songs`, { headers: authHeaders() });
    return res.json();
  },

  getSongById: async (id) => {
    const res = await fetch(`${BASE_URL}/Songs/${id}`, { headers: authHeaders() });
    return res.json();
  },

  uploadSong: async (audioFile, artistName) => {
    const formData = new FormData();
    formData.append("audioFile", audioFile);
    formData.append("artistName", artistName);
    const res = await fetch(`${BASE_URL}/Songs/upload`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
      body: formData,
    });
    return res.json();
  },

  deleteSong: async (id) => {
    await fetch(`${BASE_URL}/Songs/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
  },
  updateSong: async (id, fields) => {
    const res = await fetch(`${BASE_URL}/Songs/${id}`, {
      method: "PATCH",
      headers: authHeaders(),
      body: JSON.stringify(fields),
    });
    return res.json();
  },

  // History
  getAllHistory: async () => {
    const res = await fetch(`${BASE_URL}/ListeningHistory`, { headers: authHeaders() });
    return res.json();
  },

addHistory: async (songId, userId, duration) => {
    const res = await fetch(`${BASE_URL}/ListeningHistory`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        songId,
        userId: parseInt(userId),
        duration,
      }),
    });
    return res.json();
  },

  // Recommendations
  getAIRecommendations: async (userId) => {
    const res = await fetch(`${BASE_URL}/Recommendations/generate/${userId}`, {
      headers: authHeaders(),
    });
    return res.json();
  },

getTimeBasedRecommendations: async (userId) => {
    const res = await fetch(`${BASE_URL}/Recommendations/now/${userId}`, {
      headers: authHeaders(),
    });
    return res.json();
},

  getSavedRecommendations: async (userId) => {
    const res = await fetch(`${BASE_URL}/Recommendations/saved/${userId}`, {
      headers: authHeaders(),
    });
    return res.json();
  },
};