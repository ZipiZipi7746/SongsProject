import { useEffect, useState } from "react";
import { songsApi } from "../api/songsApi";
import { useAuth } from "../context/AuthContext";
import { Music, Search, Play, Pause, X, Clock, Sparkles, Calendar } from "lucide-react";

function ProgressBar({ audio }) {
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const updateProgress = () => setProgress(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", updateDuration);
    audio.addEventListener("durationchange", updateDuration);
    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", updateDuration);
      audio.removeEventListener("durationchange", updateDuration);
    };
  }, [audio]);

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    audio.currentTime = ratio * duration;
  };

  const formatTime = (sec) => {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const percent = duration ? (progress / duration) * 100 : 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", direction: "ltr" }}>
      <span style={{ color: "#6B5A8E", fontSize: "11px", minWidth: "35px" }}>{formatTime(progress)}</span>
      <div onClick={handleSeek} style={{ flex: 1, height: "4px", background: "rgba(124,58,237,0.3)", borderRadius: "2px", cursor: "pointer", position: "relative", direction: "ltr" }}>
        <div style={{ width: `${percent}%`, height: "100%", background: "linear-gradient(90deg,#7C3AED,#EC4899)", borderRadius: "2px", position: "relative" }}>
          <div style={{ position: "absolute", right: "-6px", top: "-4px", width: "12px", height: "12px", background: "white", borderRadius: "50%", boxShadow: "0 0 4px rgba(124,58,237,0.8)" }} />
        </div>
      </div>
      <span style={{ color: "#6B5A8E", fontSize: "11px", minWidth: "35px", textAlign: "right" }}>{formatTime(duration)}</span>
    </div>
  );
}

export default function Songs() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";

  const TABS = isAdmin ? [
    { id: "all", label: "כל השירים", icon: Music },
  ] : [
    { id: "all", label: "כל השירים", icon: Music },
    { id: "ai", label: "מומלץ לי", icon: Sparkles },
    { id: "now", label: "מתאים עכשיו", icon: Calendar },
    { id: "history", label: "היסטוריה שלי", icon: Clock },
  ];

  const [songs, setSongs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio] = useState(new Audio());
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    loadTab("all");
  }, []);

  useEffect(() => {
    return () => audio.pause();
  }, [audio]);

  const loadTab = async (tab) => {
    setLoading(true);
    setActiveTab(tab);
    setSearch("");
    try {
      let data = [];
      if (tab === "all") data = await songsApi.getAllSongs();
      else if (tab === "ai") data = await songsApi.getAIRecommendations(user.userId);
      else if (tab === "now") data = await songsApi.getTimeBasedRecommendations(user.userId);
      else if (tab === "history") {
        const history = await songsApi.getAllHistory();
        const myHistory = history.filter(h => h.userId === parseInt(user.userId));
        const songIds = [...new Set(myHistory.map(h => h.songId))];
        const allSongs = await songsApi.getAllSongs();
        data = allSongs.filter(s => songIds.includes(s.songId));
      }
      setSongs(data);
    } catch (e) {
      setSongs([]);
    }
    setLoading(false);
  };

  const handlePlay = (song) => {
    if (currentSong?.songId === song.songId) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        if (startTime) {
          const duration = Math.floor((Date.now() - startTime) / 1000);
          songsApi.addHistory(song.songId, user.userId, duration);
          setStartTime(null);
        }
      } else {
        audio.play();
        setIsPlaying(true);
        setStartTime(Date.now());
      }
      return;
    }
    if (currentSong && startTime) {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      songsApi.addHistory(currentSong.songId, user.userId, duration);
    }
    audio.pause();
    audio.src = song.audioUrl;
    audio.play();
    setCurrentSong(song);
    setIsPlaying(true);
    setStartTime(Date.now());
  };

  const handleClose = () => {
    if (currentSong && startTime) {
      const duration = Math.floor((Date.now() - startTime) / 1000);
      songsApi.addHistory(currentSong.songId, user.userId, duration);
    }
    audio.pause();
    setCurrentSong(null);
    setIsPlaying(false);
    setStartTime(null);
  };

  const filtered = songs.filter(s =>
    s.title?.toLowerCase().includes(search.toLowerCase()) ||
    s.artistName?.toLowerCase().includes(search.toLowerCase()) ||
    s.genre?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ direction: "rtl" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 className="gradient-text" style={{ fontSize: "24px", fontWeight: "bold", margin: 0 }}>ספריית שירים</h1>
        <span style={{ color: "#6B5A8E", fontSize: "14px" }}>{filtered.length} שירים</span>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => loadTab(tab.id)}
              style={{
                padding: "8px 16px", borderRadius: "12px", border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: "600",
                background: activeTab === tab.id
                  ? "linear-gradient(135deg,#7C3AED,#EC4899)"
                  : "rgba(124,58,237,0.15)",
                color: activeTab === tab.id ? "white" : "#A99DC7",
                transition: "all 0.2s"
              }}>
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div style={{ position: "relative", marginBottom: "24px" }}>
        <Search size={16} style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", color: "#6B5A8E" }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="חיפוש לפי שם, זמר, ז'אנר..."
          style={{ width: "100%", padding: "10px 40px 10px 12px", borderRadius: "12px", border: "1px solid rgba(124,58,237,0.3)", background: "rgba(15,10,30,0.8)", color: "white", outline: "none", boxSizing: "border-box" }}
        />
      </div>

      {/* Songs Grid */}
      {loading ? (
        <div style={{ textAlign: "center", color: "#6B5A8E", padding: "48px" }}>
          {activeTab === "ai" ? "🤖 ה-AI מנתח את ההעדפות שלך..." : "טוען..."}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", color: "#6B5A8E", padding: "48px" }}>
          <Music size={48} style={{ margin: "0 auto 16px", opacity: 0.3, display: "block" }} />
          <p>{activeTab === "history" ? "עוד לא האזנת לשירים" : "לא נמצאו שירים"}</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "16px", paddingBottom: currentSong ? "120px" : "0" }}>
          {filtered.map(song => (
            <div key={song.songId} className="card-glass" style={{ padding: "16px", cursor: "pointer" }}
              onClick={() => handlePlay(song)}>
              <div style={{ width: "100%", aspectRatio: "1", background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "12px" }}>
                {currentSong?.songId === song.songId && isPlaying
                  ? <Pause size={32} color="white" />
                  : <Play size={32} color="white" style={{ opacity: 0.9 }} />
                }
              </div>
              <p style={{ margin: "0 0 4px", fontWeight: "600", fontSize: "14px", color: "white" }}>{song.title}</p>
              <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#A99DC7" }}>{song.artistName}</p>
              <span style={{ fontSize: "11px", padding: "2px 8px", borderRadius: "20px", background: "rgba(124,58,237,0.25)", color: "#C4B5FD" }}>{song.genre}</span>
            </div>
          ))}
        </div>
      )}

      {/* Player */}
      {currentSong && (
        <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, background: "rgba(15,10,30,0.97)", borderTop: "1px solid rgba(124,58,237,0.3)", padding: "12px 24px", zIndex: 200 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div style={{ width: "48px", height: "48px", background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Music size={20} color="white" />
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: "600", color: "white", fontSize: "14px" }}>{currentSong.title}</p>
                <p style={{ margin: 0, color: "#A99DC7", fontSize: "12px" }}>{currentSong.artistName}</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <button onClick={() => handlePlay(currentSong)}
                style={{ background: "linear-gradient(135deg,#7C3AED,#EC4899)", border: "none", borderRadius: "50%", width: "44px", height: "44px", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                {isPlaying ? <Pause size={20} color="white" /> : <Play size={20} color="white" />}
              </button>
              <button onClick={handleClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B5A8E" }}>
                <X size={20} />
              </button>
            </div>
          </div>
          <ProgressBar audio={audio} />
        </div>
      )}
    </div>
  );
}