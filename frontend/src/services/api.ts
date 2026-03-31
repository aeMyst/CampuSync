import axios, { type InternalAxiosRequestConfig } from "axios";

// import wherever you read/write the token (login, logout, etc.)export const AUTH_TOKEN_STORAGE_KEY = "campusync.auth.token";
export const AUTH_TOKEN_STORAGE_KEY = "campusync.auth.token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
});

// add bearer token to each request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

export default api;