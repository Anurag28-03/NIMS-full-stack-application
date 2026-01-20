import axios from "axios";

// Use Vite env var for API base URL; fallback to localhost
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Login
export const loginUser = async (credentials) => {
  const { data } = await api.post("/users/login", credentials);
  return data;
};

// Signup
export const signupUser = async (payload, token) => {
  const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  const { data } = await api.post("/users/signup", payload, config);
  return data;
};

// Verify token (backend should expose a verify endpoint)
export const verifyToken = async (token) => {
  const { data } = await api.get("/users/verify", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

// Settings
export const getSettings = async (token) => {
  const { data } = await api.get('/settings', { headers: { Authorization: `Bearer ${token}` } });
  return data;
};

export const updateSettings = async (tabsPayload, token) => {
  const { data } = await api.put('/settings', { tabs: tabsPayload }, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};

// Users
export const getUsers = async (token) => {
  const { data } = await api.get('/users', { headers: { Authorization: `Bearer ${token}` } });
  return data;
};

export const updateUserTabs = async (userId, tabs, token) => {
  const { data } = await api.put(`/users/${userId}/tabs`, { tabs }, { headers: { Authorization: `Bearer ${token}` } });
  return data;
};