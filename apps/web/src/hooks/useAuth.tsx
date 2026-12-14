import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";
import { User } from "../types";

type AuthContextType = {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => void;
  register: (data: { email: string; password: string; firstName: string; lastName: string }) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Client-side demo session so the store can be previewed without a backend
const DEMO_KEY = "demo-session";
const DEMO_USER: User = {
  id: "demo-user",
  email: "demo@refinedelegance.com",
  firstName: "Demo",
  lastName: "Shopper",
  role: "customer",
};

const hasDemoSession = () => {
  try {
    return localStorage.getItem(DEMO_KEY) === "1";
  } catch {
    return false;
  }
};

const setDemoSession = (on: boolean) => {
  try {
    if (on) localStorage.setItem(DEMO_KEY, "1");
    else localStorage.removeItem(DEMO_KEY);
  } catch {}
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    if (hasDemoSession()) {
      setUser(DEMO_USER);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/auth/me");
      setUser(res.data.data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    setUser(res.data.data.user);
  };

  const loginDemo = () => {
    setDemoSession(true);
    setUser(DEMO_USER);
  };

  const register = async (data: { email: string; password: string; firstName: string; lastName: string }) => {
    await api.post("/auth/register", data);
  };

  const logout = async () => {
    if (hasDemoSession()) setDemoSession(false);
    else await api.post("/auth/logout").catch(() => {});
    setUser(null);
  };

  const refresh = async () => {
    await api.post("/auth/refresh");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loading, login, loginDemo, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
