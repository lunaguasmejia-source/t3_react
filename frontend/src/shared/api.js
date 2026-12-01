// Cliente de la API. Guárdalo como src/shared/api.js
// La dirección del backend sale de la variable VITE_API_URL (archivo .env del frontend).
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Inténtalo de nuevo.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Ocurrió un error. Inténtalo de nuevo.");
    err.status = res.status;
    err.fields = data.fields;
    throw err;
  }
  return data;
}

export const registerUser = (payload) => request("/api/auth/register", { method: "POST", body: payload });
export const loginUser = (payload) => request("/api/auth/login", { method: "POST", body: payload });
export const getMe = (token) => request("/api/auth/me", { token });
export const getUsers = (token) => request("/api/admin/users", { token });
