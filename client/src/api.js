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
