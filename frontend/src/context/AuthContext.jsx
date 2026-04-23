import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../utils/api";

const AuthContext = createContext(null);
const STORAGE_KEY = "tw_user";
const TOKEN_KEY = "tw_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user]);

  const loginWithData = (userData, token) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  };

  const loginApi = async ({ email, password }) => {
    const res = await api.post("/auth/login", { email, password });
    if (res.ok) {
      const { token, name, email: e, role } = res.data;
      loginWithData({ name, email: e, role: role?.toLowerCase() || "user" }, token);
      return { ok: true, fallback: false };
    }
    if (res.status === 0) {
      loginWithData({ name: "Demo User", email, role: "user" });
      return { ok: true, fallback: true };
    }
    return { ok: false, error: res.error || "Login failed" };
  };

  const registerApi = async ({ name, email, phone, password }) => {
    const res = await api.post("/auth/register", { name, email, phone, password });
    if (res.ok) {
      const { token, name: n, email: e, role } = res.data;
      loginWithData({ name: n, email: e, role: role?.toLowerCase() || "user" }, token);
      return { ok: true, fallback: false };
    }
    if (res.status === 0) {
      loginWithData({ name, email, role: "user" });
      return { ok: true, fallback: true };
    }
    return { ok: false, error: res.error || "Registration failed" };
  };

  return (
    <AuthContext.Provider value={{ user, login: loginWithData, logout, loginApi, registerApi }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
