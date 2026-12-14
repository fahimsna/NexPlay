// Single source of truth for backend URLs.
// VITE_API_URL may be set with or without a trailing "/api" — both work.

const RAW_URL =
  import.meta.env.VITE_API_URL || "https://nexplay-6jls.onrender.com";

export const API_ROOT = RAW_URL.replace(/\/+$/, "").replace(/\/api$/, "");

export const API_BASE_URL = `${API_ROOT}/api`;

export const UPLOADS_URL = `${API_ROOT}/uploads`;

// Render's free tier sleeps when idle and can take ~60s to wake up.
export const API_TIMEOUT = 90000;

export const getUploadUrl = (file) => {
  if (!file) return "";
  if (/^(https?:|data:|blob:)/.test(file)) return file;
  return `${UPLOADS_URL}/${file.replace(/^\/?(uploads\/)?/, "")}`;
};

// Shared interceptors: attach token, and log out when the token is rejected.
export const AUTH_EXPIRED_EVENT = "nexplay:auth-expired";

export const applyInterceptors = (instance) => {
  instance.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      return config;
    },
    (error) => Promise.reject(error),
  );

  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error.response?.status;
      const message = error.response?.data?.message || "";

      if (
        status === 401 &&
        localStorage.getItem("token") &&
        /token/i.test(message)
      ) {
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
      }

      return Promise.reject(error);
    },
  );

  return instance;
};

// Turn an axios error into a message a person can act on.
export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === "ECONNABORTED") {
    return "The server is taking too long to respond. It may be starting up – please try again in a minute.";
  }

  if (!error?.response) {
    return "Can't reach the server. Check your internet connection, or try again in a minute while the server starts up.";
  }

  return fallback;
};
