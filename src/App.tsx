import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Songs from "./pages/Songs";
import Admin from "./pages/Admin";
import History from "./pages/History";
import NotFound from "./pages/NotFound";

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#0F0A1E", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color: "#A78BFA", fontSize: "18px" }}>טוען...</div>
    </div>
  );

  if (!user) return <Login />;

  return (
      <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/songs" />} />
        <Route path="songs" element={<Songs />} />
        {user.role === "Admin" && <Route path="admin" element={<Admin />} />}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;