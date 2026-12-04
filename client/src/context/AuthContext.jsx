import { createContext, useContext, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ledgr_user")); } catch { return null; }
  });
  async function authenticate(path, data) {
    const { data: result } = await api.post(`/auth/${path}`, data);
    localStorage.setItem("ledgr_token", result.token);
    localStorage.setItem("ledgr_user", JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }
  function logout() {
    localStorage.removeItem("ledgr_token");
    localStorage.removeItem("ledgr_user");
    setUser(null);
  }
  return <AuthContext.Provider value={{ user, setUser, login: (d) => authenticate("login", d), register: (d) => authenticate("register", d), logout }}>
    {children}
  </AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
