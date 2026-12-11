import { createContext, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    api("/users/me")
      .then(setUser)
      .catch((e) => { if (e.status === 401) tokenStore.clear(); })
      .finally(() => setLoading(false));
  }, []);

  const finish = (data) => { tokenStore.set(data.access_token); setUser(data.user); return data.user; };
  const login = async (email, password) => finish(await api("/auth/login", { method: "POST", body: { email, password }, auth: false }));
  const register = async (body) => finish(await api("/auth/register", { method: "POST", body, auth: false }));
  const logout = () => { tokenStore.clear(); setUser(null); };

  return <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
