import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || "/api" });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ledgr_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("ledgr_token");
      localStorage.removeItem("ledgr_user");
      if (!["/login", "/register"].includes(window.location.pathname)) window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);
export default api;
