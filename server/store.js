// One interface, two backends:
//   - Supabase (Stage 3+): real, permanent database
//   - local memory (Stage 2): resets whenever the server restarts
import { projects as seed } from "./data.js";

export function createStore(supabase) {
  return supabase ? supabaseStore(supabase) : memoryStore();
}

const fail = (error) => {
  console.error("Store error:", error.message);
  throw new Error("Database error");
};

function supabaseStore(db) {
  return {
    source: "supabase",
    async listProjects() {
      const { data, error } = await db.from("projects").select("*").order("sort_order").order("id");
      if (error) fail(error);
      return data;
    },
    async createProject(p) {
      const { data, error } = await db.from("projects").insert(p).select().single();
      if (error) fail(error);
      return data;
    },
    async updateProject(id, p) {
      const { data, error } = await db.from("projects").update(p).eq("id", id).select().maybeSingle();
      if (error) fail(error);
      return data;
    },
    async deleteProject(id) {
      const { error } = await db.from("projects").delete().eq("id", id);
      if (error) fail(error);
    },
    async addMessage(m) {
      const { error } = await db.from("messages").insert(m);
      if (error) fail(error);
    },
    async listMessages() {
      const { data, error } = await db.from("messages").select("*").order("created_at", { ascending: false });
      if (error) fail(error);
      return data;
    },
    async deleteMessage(id) {
      const { error } = await db.from("messages").delete().eq("id", id);
      if (error) fail(error);
    },
  };
}

function memoryStore() {
  let projects = seed.map((p, i) => ({ ...p, sort_order: i + 1 }));
  let messages = [];
  let nextProject = projects.length + 1;
  let nextMessage = 1;
  const sorted = () => [...projects].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  return {
    source: "local",
    async listProjects() { return sorted(); },
    async createProject(p) { const row = { id: nextProject++, ...p }; projects.push(row); return row; },
    async updateProject(id, p) {
      const i = projects.findIndex((x) => x.id === id);
      if (i < 0) return null;
      projects[i] = { ...projects[i], ...p };
      return projects[i];
    },
    async deleteProject(id) { projects = projects.filter((x) => x.id !== id); },
    async addMessage(m) { messages.unshift({ id: nextMessage++, ...m, created_at: new Date().toISOString() }); },
    async listMessages() { return messages; },
    async deleteMessage(id) { messages = messages.filter((x) => x.id !== id); },
  };
}
