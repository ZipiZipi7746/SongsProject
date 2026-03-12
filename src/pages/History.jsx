import { useEffect, useState } from "react";
import { songsApi } from "../api/songsApi";
import { History as HistoryIcon } from "lucide-react";

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    songsApi.getAllHistory().then(data => {
      setHistory(data);
      setLoading(false);
    });
  }, []);

  return (
    <div style={{ direction: "rtl" }}>
      <h1 className="gradient-text" style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}>
        היסטוריית האזנה
      </h1>

      <div className="card-glass" style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: "32px", textAlign: "center", color: "#6B5A8E" }}>טוען...</div>
        ) : history.length === 0 ? (
          <div style={{ padding: "48px", textAlign: "center", color: "#6B5A8E" }}>
            <HistoryIcon size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
            <p>אין היסטוריית האזנה עדיין</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(124,58,237,0.2)" }}>
                {["מזהה שיר", "מזהה משתמש", "תאריך האזנה", "משך"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "right", fontSize: "12px", color: "#A99DC7", fontWeight: "500" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {history.map((item, i) => (
                <tr key={item.historyId} style={{ borderBottom: "1px solid rgba(124,58,237,0.1)", background: i % 2 === 0 ? "transparent" : "rgba(124,58,237,0.05)" }}>
                  <td style={{ padding: "12px 16px", color: "white", fontSize: "14px" }}>{item.songId}</td>
                  <td style={{ padding: "12px 16px", color: "#A99DC7", fontSize: "14px" }}>{item.userId}</td>
                  <td style={{ padding: "12px 16px", color: "#A99DC7", fontSize: "14px" }}>
                    {new Date(item.listenDate).toLocaleDateString("he-IL")}
                  </td>
                  <td style={{ padding: "12px 16px", color: "#A99DC7", fontSize: "14px" }}>{item.duration} שניות</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}