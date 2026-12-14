import React, { createContext, useContext, useState } from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

const TOKEN_KEY = "adega_token";
const USER_KEY = "adega_usuario";

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [usuario, setUsuario] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(false);

  function saveSession(authData) {
    const receivedToken = authData?.token || authData?.accessToken || "";
    const receivedUser = authData?.usuario || authData?.user || authData || null;

    if (receivedToken) {
      localStorage.setItem(TOKEN_KEY, receivedToken);
      setToken(receivedToken);
    }
    if (receivedUser && typeof receivedUser === "object") {
      localStorage.setItem(USER_KEY, JSON.stringify(receivedUser));
      setUsuario(receivedUser);
    }
  }

  async function login({ email, senha }) {
    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: { email, senha },
      });
      saveSession(data);
      return data;
    } finally {
      setLoading(false);
    }
  }

  async function cadastrar({ nome, email, senha }) {
    setLoading(true);
    try {
      const data = await apiRequest("/auth/cadastro", {
        method: "POST",
        body: { nome, email, senha },
      });
      if (data?.token || data?.usuario || data?.user) {
        saveSession(data);
      }
      return data;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken("");
    setUsuario(null);
  }

  const isAuthenticated = Boolean(token);
  const isAdmin = usuario?.tipo === "admin";

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        isAuthenticated,
        isAdmin,
        loading,
        login,
        cadastrar,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
