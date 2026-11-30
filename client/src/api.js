import axios from "axios";

const apiUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const baseURL = apiUrl
  ? apiUrl.endsWith("/api")
    ? apiUrl
    : `${apiUrl}/api`
  : "/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

// Attach JWT token to outgoing requests when available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
