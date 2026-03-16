import { createContext, useContext, useState, useEffect } from "react";
import { setUser, clearUser } from "../store/userSlice";
import { store } from "../store/store";

interface User {
  token: string;
  role: string;
  username: string;
  userId: string;
}

interface AuthContextType {
  user: User | null;
  login: (data: User) => void;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    const userId = localStorage.getItem("userId");
    if (token && role && username && userId) {
      const userData = { token, role, username, userId };
      setUserState(userData);
      store.dispatch(setUser(userData));
    }
    setLoading(false);
  }, []);

  const login = (data: User) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("role", data.role);
    localStorage.setItem("username", data.username);
    localStorage.setItem("userId", String(data.userId));
    setUserState(data);
    store.dispatch(setUser(data));
  };

  const logout = () => {
    localStorage.clear();
    setUserState(null);
    store.dispatch(clearUser());
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext)!;