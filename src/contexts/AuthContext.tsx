import React from "react";
import api from "@/services/api";

type AuthUser = {
  id: string;
  role: "user" | "admin" | "super_admin";
  name?: string;
  email?: string;
  username?: string;
};

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  isAdmin: boolean;
  isSuperAdmin: boolean;
};

const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [loading, setLoading] = React.useState<boolean>(false);

  const refresh = React.useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (!token) {
      setUser(null);
      return;
    }
    setLoading(true);
    try {
      const res = await api.me();
      if (res.success) {
        // backend returns { success, user }
        const payload = (res as any).user as AuthUser;
        setUser(payload || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const value: AuthContextType = {
    user,
    loading,
    refresh,
    isAdmin: !!user && (user.role === "admin" || user.role === "super_admin"),
    isSuperAdmin: !!user && user.role === "super_admin",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
