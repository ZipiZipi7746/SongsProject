import { useNavigate } from "react-router-dom";
import { Music } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: "100vh", background: "#0F0A1E",
      display: "flex", alignItems: "center", justifyContent: "center",
      direction: "rtl", flexDirection: "column", gap: "24px"
    }}>
      <Music size={64} style={{ color: "#A78BFA", opacity: 0.5 }} />
      <h1 className="gradient-text" style={{ fontSize: "80px", margin: 0, fontWeight: "bold" }}>404</h1>
      <p style={{ color: "#A99DC7", fontSize: "18px", margin: 0 }}>הדף שחיפשת לא נמצא</p>
      <button onClick={() => navigate("/songs")} className="btn-primary">
        חזרה לספריית השירים
      </button>
    </div>
  );
}