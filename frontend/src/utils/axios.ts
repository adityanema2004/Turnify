// Global response error handling
//interceptors are functions that axios calls automatically before a request is sent or after a response is received.
// They act like middleware that intercepts HTTP traffic, allowing you to transform requests/response or handle error globally
import axios from "axios";

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const baseURL = rawBaseUrl ? rawBaseUrl.replace(/\/+$/, "") : "/api";

const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("turnify_user");

  if (stored) {
    try {
      const user = JSON.parse(stored);

      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch {
      localStorage.removeItem("turnify_user");
    }
  }

  return config;
});

// Handle responses
api.interceptors.response.use(
  (response) => response,
  (error) => {

    if (!error.response) {
      console.error("Network error:", error.message);
      return Promise.reject(error);
    }

    const status = error.response.status;

    if (status === 401) {
      localStorage.removeItem("turnify_user");

      if (!window.location.pathname.includes("/login")) {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
