import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSongs, deleteSong, updateSong, addSong } from "../store/songsSlice";
import { Song } from "../api/songsApi";
import { RootState, AppDispatch } from "../store/store";
import { Plus, Trash2, Music, Upload, X, Pencil, Check, CheckCircle, AlertCircle } from "lucide-react";

interface EditForm {
  [key: string]: string;
  title: string;
  artistName: string;
  genre: string;
  lyricsSummary: string;
}

export default function Admin() {
  const dispatch = useDispatch<AppDispatch>();
  const { items: songs, loading } = useSelector((state: RootState) => state.songs);

  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [artistName, setArtistName] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [editingSong, setEditingSong] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    title: "", artistName: "", genre: "", lyricsSummary: ""
  });
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    dispatch(fetchSongs());
  }, [dispatch]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile || !artistName) return;
    setSaving(true);
    try {
      await dispatch(addSong({ audioFile, artistName })).unwrap();
      setArtistName("");
      setAudioFile(null);
      setShowForm(false);
      showToast("השיר נוסף בהצלחה!", "success");
    } catch (error: unknown) {
      const err = error as { message?: string };
      showToast(err.message || "שגיאה בהוספת השיר", "error");
    }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("למחוק את השיר?")) return;
    try {
      await dispatch(deleteSong(id)).unwrap();
      showToast("השיר נמחק בהצלחה", "success");
    } catch {
      showToast("שגיאה במחיקת השיר", "error");
    }
  };

  const startEdit = (song: Song) => {
    setEditingSong(song.songId);
    setEditForm({
      title: song.title,
      artistName: song.artistName,
      genre: song.genre,
      lyricsSummary: song.lyricsSummary ?? "",
    });
  };

  const handleSaveEdit = async (id: number) => {
    try {
      await dispatch(updateSong({ id, fields: editForm })).unwrap();
      setEditingSong(null);
      showToast("השיר עודכן בהצלחה", "success");
    } catch {
      showToast("שגיאה בעדכון השיר", "error");
    }
  };

  return (
    <div style={{ direction: "rtl" }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: "80px", left: "50%", transform: "translateX(-50%)",
          background: toast.type === "success" ? "rgba(52,211,153,0.15)" : "rgba(248,113,113,0.15)",
          border: `1px solid ${toast.type === "success" ? "#34D399" : "#F87171"}`,
          borderRadius: "12px", padding: "12px 24px", zIndex: 999,
          display: "flex", alignItems: "center", gap: "8px", color: "white"
        }}>
          {toast.type === "success"
            ? <CheckCircle size={16} color="#34D399" />
            : <AlertCircle size={16} color="#F87171" />}
          {toast.message}
        </div>
      )}

      <div className="admin-header">
        <h1 className="gradient-text songs-title">ניהול מאגר שירים</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Plus size={16} /> הוסף שיר
        </button>
      </div>

      {showForm && (
        <div className="card-glass" style={{ padding: "24px", marginBottom: "24px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ margin: 0, color: "white" }}>הוספת שיר חדש באמצעות AI</h2>
            <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A78BFA" }}>
              <X size={20} />
            </button>
          </div>
          <form onSubmit={handleUpload} className="form-upload">
            <div>
              <label className="form-label">שם הזמר</label>
              <input
                value={artistName}
                onChange={e => setArtistName(e.target.value)}
                placeholder="שם הזמר..."
                required
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">קובץ שמע</label>
              <input
                type="file"
                accept="audio/*"
                onChange={e => setAudioFile(e.target.files?.[0] ?? null)}
                required
                style={{ color: "white" }}
              />
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button type="submit" disabled={saving} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Upload size={16} /> {saving ? "מנתח עם AI..." : "העלה ונתח"}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: "10px 24px", borderRadius: "12px", border: "none", background: "rgba(124,58,237,0.15)", color: "#A99DC7", cursor: "pointer" }}>
                ביטול
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card-glass" style={{ overflow: "hidden" }}>
        <div style={{ padding: "16px", borderBottom: "1px solid rgba(124,58,237,0.2)" }}>
          <h2 style={{ margin: 0, color: "white" }}>שירים במאגר ({songs.length})</h2>
        </div>
        {loading ? (
          <div className="loading-text">טוען...</div>
        ) : songs.length === 0 ? (
          <div className="empty-state">
            <Music size={48} style={{ margin: "0 auto 16px", opacity: 0.3, display: "block" }} />
            <p>אין שירים במאגר עדיין</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(124,58,237,0.2)" }}>
                {["שם השיר", "זמר", "ז'אנר", "תיאור", ""].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "right", fontSize: "12px", color: "#A99DC7", fontWeight: "500" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {songs.map((song, i) => (
                <tr key={song.songId} style={{ borderBottom: "1px solid rgba(124,58,237,0.1)", background: i % 2 === 0 ? "transparent" : "rgba(124,58,237,0.05)" }}>
                  {editingSong === song.songId ? (
                    <>
                      <td style={{ padding: "8px 16px" }}>
                        <input value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} className="table-input" />
                      </td>
                      <td style={{ padding: "8px 16px" }}>
                        <input value={editForm.artistName} onChange={e => setEditForm(f => ({ ...f, artistName: e.target.value }))} className="table-input" />
                      </td>
                      <td style={{ padding: "8px 16px" }}>
                        <input value={editForm.genre} onChange={e => setEditForm(f => ({ ...f, genre: e.target.value }))} className="table-input" />
                      </td>
                      <td style={{ padding: "8px 16px" }}>
                        <input value={editForm.lyricsSummary} onChange={e => setEditForm(f => ({ ...f, lyricsSummary: e.target.value }))} className="table-input" />
                      </td>
                      <td style={{ padding: "8px 16px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button onClick={() => handleSaveEdit(song.songId)} style={{ background: "none", border: "none", cursor: "pointer", color: "#34D399" }}>
                            <Check size={16} />
                          </button>
                          <button onClick={() => setEditingSong(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B5A8E" }}>
                            <X size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: "12px 16px", color: "white", fontSize: "14px", fontWeight: "600" }}>{song.title}</td>
                      <td style={{ padding: "12px 16px", color: "#A99DC7", fontSize: "14px" }}>{song.artistName}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <span className="song-genre">{song.genre}</span>
                      </td>
                      <td style={{ padding: "12px 16px", color: "#A99DC7", fontSize: "12px", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.lyricsSummary}</td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button onClick={() => startEdit(song)} style={{ background: "none", border: "none", cursor: "pointer", color: "#A78BFA", padding: "6px" }}>
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => handleDelete(song.songId)} style={{ background: "none", border: "none", cursor: "pointer", color: "#F87171", padding: "6px" }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}