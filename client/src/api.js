import { fallbackProjects } from "./fallbackProjects.js";

// Where is the backend? Locally it's :4000, in production it comes from Vercel's env var.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");

// Load projects from the backend. If it's unreachable, fall back to the
// data bundled in the frontend so the site never looks broken.
export async function fetchProjects() {
  try {
    const res = await fetch(`${API_URL}/api/projects`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { projects: data.projects, source: data.source };
  } catch (err) {
    console.warn("API unreachable, using bundled data:", err.message);
    return { projects: fallbackProjects, source: "frontend" };
  }
}

export async function sendMessage(payload) {
  const res = await fetch(`${API_URL}/api/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Could not send message");
  return data;
}

/* ---------------- admin ---------------- */
const TOKEN_KEY = "admin_token";
export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

async function adminFetch(path, options = {}) {
  const res = await fetch(`${API_URL}/api/admin${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken() || ""}`, ...options.headers },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") { clearToken(); throw new Error("SESSION_EXPIRED"); }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export async function adminLogin(password) {
  const data = await adminFetch("/login", { method: "POST", body: JSON.stringify({ password }) });
  sessionStorage.setItem(TOKEN_KEY, data.token);
  return data;
}
export const adminMe = () => adminFetch("/me");
export const adminProjects = () => adminFetch("/projects").then((d) => d.projects);
export const adminSaveProject = (p) =>
  p.id
    ? adminFetch(`/projects/${p.id}`, { method: "PUT", body: JSON.stringify(p) })
    : adminFetch("/projects", { method: "POST", body: JSON.stringify(p) });
export const adminDeleteProject = (id) => adminFetch(`/projects/${id}`, { method: "DELETE" });
export const adminMessages = () => adminFetch("/messages").then((d) => d.messages);
export const adminDeleteMessage = (id) => adminFetch(`/messages/${id}`, { method: "DELETE" });
