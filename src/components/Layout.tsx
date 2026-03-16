import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { Music, Settings, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="gradient-text header-title">🎵 מאגר שירים</h1>
        <nav className="nav">
          <NavLink to="/songs" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
            <Music size={16} /> שירים
          </NavLink>
          {user?.role === "Admin" && (
            <NavLink to="/admin" className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}>
              <Settings size={16} /> ניהול
            </NavLink>
          )}
          <span className="header-username">שלום, {user?.username}</span>
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={16} /> יציאה
          </button>
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}