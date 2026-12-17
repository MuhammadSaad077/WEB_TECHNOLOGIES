import axios from "axios";

export const tokenKey = "brickshop.admin.token";
const api = axios.create({ baseURL: "/api" });
api.interceptors.request.use(config => {
  const token = localStorage.getItem(tokenKey);
  if (token) config.headers["x-auth-token"] = token;
  return config;
});
export const message = error => error.response?.data?.detail || "Could not reach the server.";
export default api;
