import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchSongs } from "../store/songsSlice";
import { fetchAIRecommendations, fetchTimeBasedRecommendations, fetchHistory } from "../store/recommendationsSlice";
import { songsApi } from "../api/songsApi";
import { useAuth } from "../context/AuthContext";
import { Music, Search, Play, Pause, X, Clock, Sparkles, Calendar } from "lucide-react";
import { RootState, AppDispatch } from "../store/store";

function ProgressBar({ audio }: { audio: HTMLAudioElement }) {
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

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = x / rect.width;
    audio.currentTime = ratio * duration;
  };

  const formatTime = (sec: number) => {
    if (!sec || isNaN(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const percent = duration ? (progress / duration) * 100 : 0;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "10px", direction: "ltr" }}>
      <span style={{ color: "#6B5A8E", fontSize: "11px", minWidth: "35px" }}>{formatTime(progress)}</span>
      <div onClick={handleSeek} style={{ flex: 1, height: "4px", background: "rgba(124,58,237,0.3)", borderRadius: "2px", cursor: "pointer", position: "relative" }}>
        <div style={{ width: `${percent}%`, height: "100%", background: "linear-gradient(90deg,#7C3AED,#EC4899)", borderRadius: "2px", position: "relative" }}>
          <div style={{ position: "absolute", right: "-6px", top: "-4px", width: "12px", height: "12px", background: "white", borderRadius: "50%", boxShadow: "0 0 4px rgba(124,58,237,0.8)" }} />
        </div>
      </div>
      <span style={{ color: "#6B5A8E", fontSize: "11px", minWidth: "35px", textAlign: "right" }}>{formatTime(duration)}</span>
    </div>
  );
}

interface Song {
  songId: number;
  title: string;
  artistName: string;
  genre: string;
  audioUrl: string;
}

export default function Songs() {
  const { user } = useAuth();
  const isAdmin = user?.role === "Admin";
  const dispatch = useDispatch<AppDispatch>();

  const { items: allSongs, loading: reduxLoading } = useSelector((state: RootState) => state.songs);
  const { aiSongs, nowSongs, historySongs, loading: recLoading } = useSelector((state: RootState) => state.recommendations);

  const TABS = isAdmin ? [
    { id: "all", label: "כל השירים", icon: Music },
  ] : [
    { id: "all", label: "כל השירים", icon: Music },
    { id: "ai", label: "מומלץ לי", icon: Sparkles },
    { id: "now", label: "מתאים עכשיו", icon: Calendar },
    { id: "history", label: "היסטוריה שלי", icon: Clock },
  ];

  const [songs, setSongs] = useState<Song[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio] = useState(new Audio());
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    if (user) dispatch(fetchSongs());
  }, [dispatch, user]);

  useEffect(() => {
    if (activeTab === "all") setSongs(allSongs);
    else if (activeTab === "ai") setSongs(aiSongs);
    else if (activeTab === "now") setSongs(nowSongs);
    else if (activeTab === "history") setSongs(historySongs);
  }, [allSongs, aiSongs, nowSongs, historySongs, activeTab]);

  useEffect(() => {
    setLoading(recLoading || reduxLoading);
  }, [recLoading, reduxLoading]);

  useEffect(() => {
    return () => audio.pause();
  }, [audio]);

  const loadTab = (tab: string) => {
    setActiveTab(tab);
    setSearch("");
    if (tab === "all") {
      setSongs(allSongs);
    } else if (tab === "ai") {
      dispatch(fetchAIRecommendations(user!.userId));
    } else if (tab === "now") {
      dispatch(fetchTimeBasedRecommendations(user!.userId));
    } else if (tab === "history") {
      dispatch(fetchHistory({ userId: user!.userId, allSongs }));
    }
  };

  const handlePlay = (song: Song) => {
    if (currentSong?.songId === song.songId) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
        if (startTime) {
          const duration = Math.floor((Date.now() - startTime) / 1000);
          songsApi.addHistory(song.songId, user!.userId, duration);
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
      songsApi.addHistory(currentSong.songId, user!.userId, duration);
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
      songsApi.addHistory(currentSong.songId, user!.userId, duration);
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
      <div className="songs-header">
        <h1 className="gradient-text songs-title">ספריית שירים</h1>
        <span className="songs-count">{filtered.length} שירים</span>
      </div>

      <div className="tabs-container">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => loadTab(tab.id)}
              className={`tab-btn ${activeTab === tab.id ? "active" : "inactive"}`}>
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      <div className="search-container">
        <Search size={16} className="search-icon" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="חיפוש לפי שם, זמר, ז'אנר..."
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading-text">
          {activeTab === "ai" ? "🤖 ה-AI מנתח את ההעדפות שלך..." : "טוען..."}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <Music size={48} style={{ margin: "0 auto 16px", opacity: 0.3, display: "block" }} />
          <p>{activeTab === "history" ? "עוד לא האזנת לשירים" : "לא נמצאו שירים"}</p>
        </div>
      ) : (
        <div className="songs-grid" style={{ paddingBottom: currentSong ? "120px" : "0" }}>
          {filtered.map(song => (
            <div key={song.songId} className="card-glass song-card" onClick={() => handlePlay(song)}>
              <div className="song-cover">
                {currentSong?.songId === song.songId && isPlaying
                  ? <Pause size={32} color="white" />
                  : <Play size={32} color="white" style={{ opacity: 0.9 }} />
                }
              </div>
              <p className="song-title">{song.title}</p>
              <p className="song-artist">{song.artistName}</p>
              <span className="song-genre">{song.genre}</span>
            </div>
          ))}
        </div>
      )}

      {currentSong && (
        <div className="player">
          <div className="player-top">
            <div className="player-info">
              <div className="player-cover">
                <Music size={20} color="white" />
              </div>
              <div>
                <p className="player-title">{currentSong.title}</p>
                <p className="player-artist">{currentSong.artistName}</p>
              </div>
            </div>
            <div className="player-controls">
              <button onClick={() => handlePlay(currentSong)} className="player-btn">
                {isPlaying ? <Pause size={20} color="white" /> : <Play size={20} color="white" />}
              </button>
              <button onClick={handleClose} className="player-close">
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