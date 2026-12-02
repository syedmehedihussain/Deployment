import "dotenv/config";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import { createStore } from "./store.js";
import { cleanProject } from "./validate.js";
import { adminEnabled, checkPassword, makeToken, requireAdmin, loginAllowed, recordLogin } from "./auth.js";

const PORT = process.env.PORT || 4000;
const allowed = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

// STAGE 3: if Supabase credentials exist we use the database, otherwise memory.
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) : null;
const store = createStore(supabase);
const source = store.source;

const app = express();
app.set("trust proxy", 1); // Vercel sits behind a proxy; needed for the real client IP
app.use(cors({ origin: allowed }));
app.use(express.json({ limit: "20kb" }));

// Wrap async handlers so a thrown error becomes a clean 500 instead of a crash.
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => res.status(500).json({ error: err.message || "Server error" }));

const idParam = (req) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

app.get("/", (_req, res) => res.send("PortfolioFlix API is running. Try /api/projects"));
app.get("/api/health", (_req, res) => res.json({ ok: true, source, admin: adminEnabled }));

/* ---------------- public ---------------- */

app.get("/api/projects", wrap(async (_req, res) => {
  res.json({ source, projects: await store.listProjects() });
}));

app.post("/api/messages", wrap(async (req, res) => {
  const { name, email, message } = req.body || {};
  const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const row = { name: clean(name, 100), email: clean(email, 200), message: clean(message, 2000) };
  if (!row.name || !row.message || !/^\S+@\S+\.\S+$/.test(row.email)) {
    return res.status(400).json({ error: "Please provide a name, a valid email and a message" });
  }
  await store.addMessage(row);
  res.status(201).json({ ok: true, source });
}));

/* ---------------- admin ---------------- */

app.post("/api/admin/login", (req, res) => {
  if (!adminEnabled) return res.status(503).json({ error: "Admin is disabled. Set ADMIN_PASSWORD on the server." });
  if (!loginAllowed(req.ip)) return res.status(429).json({ error: "Too many attempts. Try again in 15 minutes." });
  const ok = checkPassword(req.body?.password);
  recordLogin(req.ip, ok);
  if (!ok) return res.status(401).json({ error: "Wrong password" });
  res.json({ token: makeToken(), source });
});

const admin = express.Router();
admin.use(requireAdmin);

admin.get("/me", (_req, res) => res.json({ ok: true, source }));

admin.get("/projects", wrap(async (_req, res) => res.json({ projects: await store.listProjects() })));

admin.post("/projects", wrap(async (req, res) => {
  const { value, error } = cleanProject(req.body);
  if (error) return res.status(400).json({ error });
  res.status(201).json({ project: await store.createProject(value) });
}));

admin.put("/projects/:id", wrap(async (req, res) => {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Bad id" });
  const { value, error } = cleanProject(req.body, { partial: true });
  if (error) return res.status(400).json({ error });
  const project = await store.updateProject(id, value);
  if (!project) return res.status(404).json({ error: "Project not found" });
  res.json({ project });
}));

admin.delete("/projects/:id", wrap(async (req, res) => {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Bad id" });
  await store.deleteProject(id);
  res.json({ ok: true });
}));

admin.get("/messages", wrap(async (_req, res) => res.json({ messages: await store.listMessages() })));

admin.delete("/messages/:id", wrap(async (req, res) => {
  const id = idParam(req);
  if (!id) return res.status(400).json({ error: "Bad id" });
  await store.deleteMessage(id);
  res.json({ ok: true });
}));

app.use("/api/admin", admin);

// On Vercel the app is exported and run as a serverless function (no listen).
// Locally (npm run dev / npm start) we listen on a port as usual.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT} | data source: ${source} | admin: ${adminEnabled ? "on" : "off"}`);
    console.log(`Allowed origins: ${allowed.join(", ")}`);
  });
}

export default app;
