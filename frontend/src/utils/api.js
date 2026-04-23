const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

let backendStatus = null;

export function registerBackendStatus(handlers) {
  backendStatus = handlers;
}

function authHeader() {
  const token = localStorage.getItem("tw_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(auth ? authHeader() : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { ok: false, status: res.status, error: text || res.statusText, data: null };
    }

    backendStatus?.reportSuccess?.();
    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await res.json() : await res.text();
    return { ok: true, status: res.status, data, error: null };
  } catch (err) {
    backendStatus?.reportFailure?.();
    return { ok: false, status: 0, error: err.message || "Network error", data: null };
  }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  del: (path, opts) => request(path, { ...opts, method: "DELETE" }),
};
