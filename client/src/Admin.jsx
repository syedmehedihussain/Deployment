import { useCallback, useEffect, useState } from "react";
import {
  API_URL, getToken, clearToken, adminLogin, adminMe, adminProjects, adminSaveProject,
  adminDeleteProject, adminMessages, adminDeleteMessage,
} from "./api.js";

const EMPTY = {
  title: "", tagline: "", description: "", category: "Web Apps", tags: "", year: new Date().getFullYear(),
  featured: false, live_url: "", repo_url: "", color_from: "#e50914", color_to: "#141414", sort_order: 0,
};

function Login({ onDone }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await adminLogin(pw); onDone(); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="adm-login">
      <form onSubmit={submit}>
        <div className="logo">SYED<span>FLIX</span></div>
        <h1>Admin</h1>
        <input type="password" autoFocus placeholder="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn light" disabled={busy || !pw}>{busy ? "Checking…" : "Sign in"}</button>
        {err && <p className="err">{err}</p>}
        <a href="/" className="adm-back">← Back to the site</a>
      </form>
    </div>
  );
}

function ProjectForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ ...initial, tags: Array.isArray(initial.tags) ? initial.tags.join(", ") : initial.tags || "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await onSave(f); } catch (x) { setErr(x.message); setBusy(false); }
  };
  return (
    <form className="adm-form" onSubmit={submit}>
      <h3>{f.id ? `Edit: ${initial.title}` : "New project"}</h3>
      <label>Title<input required value={f.title} onChange={set("title")} /></label>
      <label>Category (rows are grouped by this)<input required value={f.category} onChange={set("category")} /></label>
      <label>Tagline<input value={f.tagline || ""} onChange={set("tagline")} /></label>
      <label>Description<textarea rows="4" value={f.description || ""} onChange={set("description")} /></label>
      <label>Tags (comma separated)<input value={f.tags} onChange={set("tags")} /></label>
      <div className="adm-two">
        <label>Live URL<input placeholder="https://" value={f.live_url || ""} onChange={set("live_url")} /></label>
        <label>GitHub URL<input placeholder="https://" value={f.repo_url || ""} onChange={set("repo_url")} /></label>
      </div>
      <div className="adm-four">
        <label>Year<input type="number" value={f.year ?? ""} onChange={set("year")} /></label>
        <label>Order<input type="number" value={f.sort_order ?? 0} onChange={set("sort_order")} /></label>
        <label>Colour A<input type="color" value={f.color_from || "#e50914"} onChange={set("color_from")} /></label>
        <label>Colour B<input type="color" value={f.color_to || "#141414"} onChange={set("color_to")} /></label>
      </div>
      <label className="adm-check"><input type="checkbox" checked={!!f.featured} onChange={set("featured")} /> Featured (shows in the billboard and Top 10)</label>
      {err && <p className="err">{err}</p>}
      <div className="actions">
        <button className="btn light" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        <button type="button" className="btn glass" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function Projects({ onError }) {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null);
  const load = useCallback(() => adminProjects().then(setList).catch(onError), [onError]);
  useEffect(() => { load(); }, [load]);

  const save = async (p) => { await adminSaveProject(p); setEditing(null); load(); };
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This can't be undone.`)) return;
    try { await adminDeleteProject(p.id); load(); } catch (e) { onError(e); }
  };

  if (editing) return <ProjectForm initial={editing} onSave={save} onCancel={() => setEditing(null)} />;
  if (!list) return <p className="loading">Loading…</p>;
  return (
    <>
      <div className="adm-bar">
        <span>{list.length} projects</span>
        <button className="btn light" onClick={() => setEditing({ ...EMPTY, sort_order: list.length + 1 })}>+ New project</button>
      </div>
      <div className="adm-table">
        {list.map((p) => (
          <div className="adm-row" key={p.id}>
            <span className="adm-swatch" style={{ background: `linear-gradient(135deg, ${p.color_from}, ${p.color_to})` }} />
            <div className="adm-main"><strong>{p.title}{p.featured && <em> featured</em>}</strong><span>{p.category} · {p.year}</span></div>
            <button className="btn glass" onClick={() => setEditing(p)}>Edit</button>
            <button className="btn danger" onClick={() => remove(p)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}

function Queries({ onError }) {
  const [list, setList] = useState(null);
  const load = useCallback(() => adminMessages().then(setList).catch(onError), [onError]);
  useEffect(() => { load(); }, [load]);
  const remove = async (m) => {
    if (!window.confirm(`Delete the message from ${m.name}?`)) return;
    try { await adminDeleteMessage(m.id); load(); } catch (e) { onError(e); }
  };
  if (!list) return <p className="loading">Loading…</p>;
  return (
    <>
      <div className="adm-bar"><span>{list.length} {list.length === 1 ? "query" : "queries"}</span><button className="btn glass" onClick={load}>Refresh</button></div>
      {list.length === 0 && <p className="loading">No messages yet. Use the contact form on the site to send one.</p>}
      <div className="adm-table">
        {list.map((m) => (
          <article className="adm-msg" key={m.id}>
            <header>
              <strong>{m.name}</strong>
              <a href={`mailto:${m.email}`}>{m.email}</a>
              <time>{new Date(m.created_at).toLocaleString()}</time>
            </header>
            <p>{m.message}</p>
            <div className="actions">
              <a className="btn light" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}>Reply by email</a>
              <button className="btn danger" onClick={() => remove(m)}>Delete</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(!!getToken());
  const [tab, setTab] = useState("queries");
  const [source, setSource] = useState("");
  const [notice, setNotice] = useState("");

  const logout = useCallback(() => { clearToken(); setAuthed(false); }, []);
  const onError = useCallback((e) => {
    if (e.message === "SESSION_EXPIRED") { setNotice("Session expired. Please sign in again."); setAuthed(false); }
    else setNotice(e.message);
  }, []);

  const enter = useCallback(() => adminMe().then((d) => { setSource(d.source); setAuthed(true); setNotice(""); }), []);
  useEffect(() => {
    if (!getToken()) return;
    enter().catch(() => clearToken()).finally(() => setChecking(false));
  }, [enter]);

  if (checking) return <p className="loading" style={{ padding: 40 }}>Checking session…</p>;
  if (!authed) return <Login onDone={enter} />;

  return (
    <div className="adm">
      <header className="adm-head">
        <a className="logo" href="/">SYED<span>FLIX</span></a>
        <span className="pill">Admin</span>
        <span className={`source ${source}`}>{source === "supabase" ? "Supabase: changes are permanent" : "Memory mode: changes reset when the server restarts"}</span>
        <span className="adm-spacer" />
        <a href="/" className="adm-back">View site</a>
        <button className="btn glass" onClick={logout}>Sign out</button>
      </header>
      <nav className="adm-tabs">
        <button className={tab === "queries" ? "on" : ""} onClick={() => setTab("queries")}>Queries</button>
        <button className={tab === "projects" ? "on" : ""} onClick={() => setTab("projects")}>Projects</button>
      </nav>
      {notice && <p className="err adm-notice">{notice}</p>}
      <main className="adm-body">
        {tab === "queries" ? <Queries onError={onError} /> : <Projects onError={onError} />}
      </main>
      <p className="adm-foot">API: {API_URL}</p>
    </div>
  );
}
