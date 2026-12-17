import { createContext, useContext, useEffect, useState } from "react";
import api, { tokenKey } from "../services/api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  function logout() {
    localStorage.removeItem(tokenKey);
    setUser(null);
  }
  useEffect(() => {
    const interceptor = api.interceptors.response.use(response => response, error => {
      if (error.response?.status === 401 && error.config.url !== "/auth") logout();
      return Promise.reject(error);
    });
    if (localStorage.getItem(tokenKey)) {
      api.get("/shop/me").then(({ data }) => {
        if (data.role === "admin") setUser(data);
        else logout();
      }).catch(logout).finally(() => setChecking(false));
    } else setChecking(false);
    return () => api.interceptors.response.eject(interceptor);
  }, []);
  async function login(credentials) {
    const { data } = await api.post("/auth", credentials);
    localStorage.setItem(tokenKey, data.token);
    setUser(data.user);
  }
  return <AuthContext.Provider value={{ user, checking, login, logout }}>{children}</AuthContext.Provider>;
}
