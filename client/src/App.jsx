import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "./profile.js";
import { fallbackProjects } from "./fallbackProjects.js";
import { fetchProjects, sendMessage } from "./api.js";

const SOURCE_LABEL = {
  frontend: "Data: bundled in frontend (Stage 1)",
  local: "Data: backend JSON file (Stage 2)",
  supabase: "Data: Supabase database (Stage 3)",
};

const gradient = (p) => `linear-gradient(135deg, ${p.color_from}, ${p.color_to})`;

function Navbar() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <nav className={`nav ${solid ? "solid" : ""}`}>
      <div className="logo">PORTFOLIOFLIX</div>
      <div className="nav-links">
        <a href="#projects">Projects</a>
        <a href="#skills">Skills</a>
        <a href="#experience">Experience</a>
        <a href="#contact">Contact</a>
      </div>
    </nav>
  );
}

function Hero({ project, onOpen }) {
  return (
    <header className="hero" style={{ "--hero": project ? gradient(project) : "#222" }}>
      <div className="hero-bg" />
      <div className="hero-fade" />
      <div className="hero-content">
        <span className="badge">N · SERIES</span>
        <h1>{profile.name}</h1>
        <p className="role">{profile.role}</p>
        <p className="lead">{profile.about}</p>
        <div className="hero-buttons">
          <a className="btn play" href="#projects">▶ Watch Projects</a>
          <a className="btn info" href={profile.resume} target="_blank" rel="noreferrer">📄 Resume</a>
          {project && (
            <button className="btn info" onClick={() => onOpen(project)}>
              ⓘ Featured: {project.title}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Card({ project, onOpen }) {
  return (
    <button className="card" onClick={() => onOpen(project)} style={{ background: gradient(project) }}>
      <span className="card-emoji">{project.emoji}</span>
      <span className="card-title">{project.title}</span>
      <span className="card-year">{project.year}</span>
    </button>
  );
}

function Row({ title, projects, onOpen }) {
  const ref = useRef(null);
  const scroll = (dir) => ref.current.scrollBy({ left: dir * 600, behavior: "smooth" });
  return (
    <section className="row">
      <h2>{title}</h2>
      <div className="row-wrap">
        <button className="arrow left" aria-label="scroll left" onClick={() => scroll(-1)}>‹</button>
        <div className="row-scroll" ref={ref}>
          {projects.map((p) => <Card key={p.id} project={p} onOpen={onOpen} />)}
        </div>
        <button className="arrow right" aria-label="scroll right" onClick={() => scroll(1)}>›</button>
      </div>
    </section>
  );
}

function Modal({ project, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  if (!project) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-art" style={{ background: gradient(project) }}>
          <span>{project.emoji}</span>
          <button className="close" onClick={onClose} aria-label="close">✕</button>
        </div>
        <div className="modal-body">
          <h3>{project.title}</h3>
          <p className="meta">
            <span className="match">{90 + (project.id % 10)}% Match</span> {project.year} · {project.category}
          </p>
          <p className="tagline">{project.tagline}</p>
          <p>{project.description}</p>
          <div className="tags">{(project.tags || []).map((t) => <span key={t}>{t}</span>)}</div>
          <div className="modal-actions">
            {project.live_url && <a className="btn play" href={project.live_url} target="_blank" rel="noreferrer">▶ Live demo</a>}
            {project.repo_url && <a className="btn info" href={project.repo_url} target="_blank" rel="noreferrer">GitHub</a>}
          </div>
        </div>
      </div>
    </div>
  );
}

function Skills() {
  return (
    <section className="block" id="skills">
      <h2>Skills</h2>
      <div className="skills">
        {profile.skills.map((s) => (
          <div className="skill" key={s.name}>
            <div className="skill-top"><span>{s.emoji} {s.name}</span><span>{s.level}%</span></div>
            <div className="bar"><div style={{ width: `${s.level}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section className="block" id="experience">
      <h2>Experience &amp; Education</h2>
      <div className="timeline">
        {profile.experience.map((e) => (
          <div className="tl-item" key={e.role}>
            <span className="tl-when">{e.when}</span>
            <strong>{e.role}</strong>
            <span>{e.org}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [state, setState] = useState({ status: "idle", error: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setState({ status: "sending", error: "" });
    try {
      await sendMessage(form);
      setForm({ name: "", email: "", message: "" });
      setState({ status: "sent", error: "" });
    } catch (err) {
      setState({ status: "error", error: err.message });
    }
  };

  return (
    <section className="block" id="contact">
      <h2>Contact</h2>
      <div className="contact-grid">
        <div>
          <p>Want to work together? Send a message, it's saved straight to my database.</p>
          <p className="links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a><br />
            <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a> ·{" "}
            <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a> ·{" "}
            <a href={profile.website} target="_blank" rel="noreferrer">Website</a>
          </p>
        </div>
        <form onSubmit={submit}>
          <input required placeholder="Your name" value={form.name} onChange={set("name")} />
          <input required type="email" placeholder="Your email" value={form.email} onChange={set("email")} />
          <textarea required rows="4" placeholder="Your message" value={form.message} onChange={set("message")} />
          <button className="btn play" disabled={state.status === "sending"}>
            {state.status === "sending" ? "Sending…" : "Send message"}
          </button>
          {state.status === "sent" && <p className="ok">✅ Message sent. Thank you!</p>}
          {state.status === "error" && <p className="err">❌ {state.error}. Is the backend running?</p>}
        </form>
      </div>
    </section>
  );
}

export default function App() {
  const [projects, setProjects] = useState(fallbackProjects);
  const [source, setSource] = useState("frontend");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    fetchProjects().then(({ projects, source }) => {
      setProjects(projects);
      setSource(source);
      setLoading(false);
    });
  }, []);

  const rows = useMemo(() => {
    const map = new Map();
    projects.forEach((p) => map.set(p.category, [...(map.get(p.category) || []), p]));
    return [...map.entries()];
  }, [projects]);

  const featured = projects.find((p) => p.featured) || projects[0];
  const trending = projects.filter((p) => p.featured);

  return (
    <>
      <Navbar />
      <Hero project={featured} onOpen={setOpen} />
      <main id="projects" className="rows">
        {loading && <p className="loading">Loading projects…</p>}
        {trending.length > 0 && <Row title="🔥 Trending Now" projects={trending} onOpen={setOpen} />}
        {rows.map(([cat, list]) => <Row key={cat} title={cat} projects={list} onOpen={setOpen} />)}
      </main>
      <Skills />
      <Experience />
      <Contact />
      <footer>
        <p>© {new Date().getFullYear()} {profile.name}. Not affiliated with any streaming service. Just a class demo. 🎬</p>
        <p className={`source ${source}`}>● {SOURCE_LABEL[source] || source}</p>
      </footer>
      <Modal project={open} onClose={() => setOpen(null)} />
    </>
  );
}
