import "dotenv/config";
import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import { projects as localProjects } from "./data.js";

const PORT = process.env.PORT || 4000; // Render injects PORT automatically
const allowed = (process.env.ALLOWED_ORIGINS || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

// STAGE 3: if Supabase credentials exist we use the database, otherwise the local file.
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
const supabase =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    : null;
const source = supabase ? "supabase" : "local";

const localMessages = []; // only used when there is no database

const app = express();
app.use(cors({ origin: allowed }));
app.use(express.json({ limit: "20kb" }));

app.get("/", (_req, res) => res.send("PortfolioFlix API is running 🎬 Try /api/projects"));

app.get("/api/health", (_req, res) => res.json({ ok: true, source }));

app.get("/api/projects", async (_req, res) => {
  if (!supabase) return res.json({ source, projects: localProjects });
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("Supabase error:", error.message);
    return res.status(500).json({ error: "Database error" });
  }
  res.json({ source, projects: data });
});

app.post("/api/messages", async (req, res) => {
  const { name, email, message } = req.body || {};
  const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const row = { name: clean(name, 100), email: clean(email, 200), message: clean(message, 2000) };

  if (!row.name || !row.message || !/^\S+@\S+\.\S+$/.test(row.email)) {
    return res.status(400).json({ error: "Please provide a name, a valid email and a message" });
  }

  if (!supabase) {
    localMessages.push({ ...row, created_at: new Date().toISOString() });
    console.log("New message (not persisted):", row);
    return res.status(201).json({ ok: true, source });
  }
  const { error } = await supabase.from("messages").insert(row);
  if (error) {
    console.error("Supabase error:", error.message);
    return res.status(500).json({ error: "Could not save message" });
  }
  res.status(201).json({ ok: true, source });
});

app.listen(PORT, () => {
  console.log(`API listening on port ${PORT} | data source: ${source}`);
  console.log(`Allowed origins: ${allowed.join(", ")}`);
});
