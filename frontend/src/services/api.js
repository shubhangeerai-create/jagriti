const BASE = ((import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:8000/api").replace(/\/$/, "");
const KEY = "jagriti_token";

export const tokenStore = {
  get: () => { try { return localStorage.getItem(KEY); } catch { return null; } },
  set: (t) => { try { localStorage.setItem(KEY, t); } catch { /* storage blocked */ } },
  clear: () => { try { localStorage.removeItem(KEY); } catch { /* storage blocked */ } },
};

function message(detail) {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((d) => String(d.msg || "").replace(/^Value error, /, "")).filter(Boolean).join(". ");
  return "Something went wrong. Please try again.";
}

export async function api(path, { method = "GET", body, auth = true, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const tok = tokenStore.get();
  if (auth && tok) headers.Authorization = `Bearer ${tok}`;
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, signal, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch (e) {
    if (e.name === "AbortError") throw e;
    const err = new Error("Cannot reach the server. Please check that the backend is running.");
    err.network = true;
    throw err;
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) { const err = new Error(message(data && data.detail)); err.status = res.status; throw err; }
  return data;
}

export const qs = (o) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => { if (v !== "" && v != null) p.set(k, v); });
  const s = p.toString();
  return s ? `?${s}` : "";
};
