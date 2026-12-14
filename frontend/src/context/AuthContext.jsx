import { createContext, useContext, useEffect, useState } from "react";

import { AUTH_EXPIRED_EVENT } from "../api/config";

const isTokenExpired = (jwtToken) => {
  try {
    const payload = JSON.parse(
      atob(jwtToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );

    return payload.exp ? payload.exp * 1000 < Date.now() : false;
  } catch {
    return true;
  }
};

const readSession = () => {
  const savedToken = localStorage.getItem("token") || "";

  if (!savedToken || isTokenExpired(savedToken)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return { user: null, token: "" };
  }

  try {
    const savedUser = localStorage.getItem("user");

    return { user: savedUser ? JSON.parse(savedUser) : null, token: savedToken };
  } catch {
    return { user: null, token: savedToken };
  }
};

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readSession().user);

  const [token, setToken] = useState(() => readSession().token);

  const login = (userData, jwtToken) => {
    setUser(userData);

    setToken(jwtToken);

    localStorage.setItem("user", JSON.stringify(userData));

    localStorage.setItem("token", jwtToken);
  };

  const logout = () => {
    setUser(null);

    setToken("");

    localStorage.removeItem("user");

    localStorage.removeItem("token");
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    }
  }, [token]);

  // Log out when the server rejects the token (expired / invalid)
  // or when the token expires while the tab is open.
  useEffect(() => {
    const handleExpired = () => logout();

    const checkExpiry = () => {
      const current = localStorage.getItem("token");

      if (current && isTokenExpired(current)) {
        logout();
      }
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    document.addEventListener("visibilitychange", checkExpiry);

    return () => {
      window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
      document.removeEventListener("visibilitychange", checkExpiry);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: Boolean(token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
};
