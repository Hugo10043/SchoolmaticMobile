import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { API_ENDPOINTS } from "../config/api";
import { requestJson } from "../services/apiClient";
import { clearSession, loadSession, saveSession } from "../services/storage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    let mounted = true;
    loadSession()
      .then((stored) => {
        if (mounted && stored) setSession(stored);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const login = async ({ usuario, password }) => {
    const data = await requestJson(API_ENDPOINTS.auth, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario, password }),
    });

    const nextSession = {
      token: data.token,
      usuario: data.usuario,
      rol: data.rol,
    };
    await saveSession(nextSession);
    setSession(nextSession);
    return nextSession;
  };

  const logout = async () => {
    await clearSession();
    setSession(null);
  };

  const value = useMemo(
    () => ({
      isLoading,
      isAuthenticated: !!session?.token,
      session,
      login,
      logout,
    }),
    [isLoading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
