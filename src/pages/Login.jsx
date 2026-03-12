import { useState } from "react";
import { songsApi } from "../api/songsApi";
import { useAuth } from "../context/AuthContext";
import { Music } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await songsApi.register(username, email, password);
        setIsRegister(false);
        setError("נרשמת בהצלחה! כעת התחבר");
      } else {
        const data = await songsApi.login(email, password);
        login(data);
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0F0A1E", display: "flex", alignItems: "center", justifyContent: "center", direction: "rtl" }}>
      <div className="card-glass" style={{ padding: "40px", width: "100%", maxWidth: "400px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <Music size={48} style={{ color: "#A78BFA", margin: "0 auto 16px" }} />
          <h1 className="gradient-text" style={{ fontSize: "28px", fontWeight: "bold", margin: 0 }}>מאגר שירים</h1>
          <p style={{ color: "#6B5A8E", marginTop: "8px" }}>{isRegister ? "צור חשבון חדש" : "התחבר לחשבון שלך"}</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {isRegister && (
            <div>
              <label style={{ color: "#A99DC7", fontSize: "12px", display: "block", marginBottom: "6px" }}>שם משתמש</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="שם משתמש..."
                required
                style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "1px solid rgba(124,58,237,0.3)", background: "rgba(15,10,30,0.8)", color: "white", outline: "none", boxSizing: "border-box", fontSize: "14px" }}
              />
            </div>
          )}
          <div>
            <label style={{ color: "#A99DC7", fontSize: "12px", display: "block", marginBottom: "6px" }}>אימייל</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "1px solid rgba(124,58,237,0.3)", background: "rgba(15,10,30,0.8)", color: "white", outline: "none", boxSizing: "border-box", fontSize: "14px" }}
            />
          </div>
          <div>
            <label style={{ color: "#A99DC7", fontSize: "12px", display: "block", marginBottom: "6px" }}>סיסמה</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="סיסמה..."
              required
              style={{ width: "100%", padding: "12px", borderRadius: "12px", border: "1px solid rgba(124,58,237,0.3)", background: "rgba(15,10,30,0.8)", color: "white", outline: "none", boxSizing: "border-box", fontSize: "14px" }}
            />
          </div>

          {error && (
            <p style={{ color: error.includes("בהצלחה") ? "#34D399" : "#F87171", fontSize: "13px", margin: 0 }}>{error}</p>
          )}

          <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: "8px" }}>
            {loading ? "טוען..." : isRegister ? "הרשם" : "התחבר"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", color: "#6B5A8E", fontSize: "14px" }}>
          {isRegister ? "יש לך כבר חשבון?" : "אין לך חשבון?"}{" "}
          <button onClick={() => { setIsRegister(!isRegister); setError(""); }}
            style={{ background: "none", border: "none", color: "#A78BFA", cursor: "pointer", textDecoration: "underline", fontSize: "14px" }}>
            {isRegister ? "התחבר" : "הרשם"}
          </button>
        </p>
      </div>
    </div>
  );
}