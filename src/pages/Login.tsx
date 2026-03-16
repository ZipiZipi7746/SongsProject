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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.includes("@") || !email.includes(".")) {
      setError("כתובת אימייל לא תקינה");
      return;
    }
    if (isRegister && username.trim().length < 2) {
      setError("שם משתמש חייב להכיל לפחות 2 תווים");
      return;
    }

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
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="card-glass login-card">
        <div className="login-header">
          <Music size={48} style={{ color: "#A78BFA", margin: "0 auto 16px", display: "block" }} />
          <h1 className="gradient-text login-title">מאגר שירים</h1>
          <p className="login-subtitle">{isRegister ? "צור חשבון חדש" : "התחבר לחשבון שלך"}</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <div>
              <label className="form-label">שם משתמש</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="שם משתמש..."
                required
                className="form-input"
              />
            </div>
          )}
          <div>
            <label className="form-label">אימייל</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              className="form-input"
            />
          </div>
          <div>
            <label className="form-label">סיסמה</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="סיסמה..."
              required
              className="form-input"
            />
          </div>

          {error && (
            <p className={`error-text ${error.includes("בהצלחה") ? "success" : "error"}`}>
              {error}
            </p>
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