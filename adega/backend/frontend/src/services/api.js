const envUrl = import.meta.env?.VITE_API_URL;
export const API_BASE_URL =
  envUrl && envUrl.trim() !== ""
    ? envUrl.trim().replace(/\/+$/, "")
    : window.location.origin;

export function getAuthToken() {
  return localStorage.getItem("adega_token") || "";
}

export async function apiRequest(endpoint, { method = "GET", body, requireAuth = false } = {}) {
  const headers = {
    "Content-Type": "application/json",
  };

  const token = getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  } else if (requireAuth) {
    throw new Error("Você precisa estar autenticado para realizar esta ação.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const errorMessage =
      (data && (data.mensagem || data.message || data.error)) ||
      `Erro na requisição (${response.status}).`;
    throw new Error(errorMessage);
  }

  return data;
}
