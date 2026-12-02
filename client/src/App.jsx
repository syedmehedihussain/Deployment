import { useEffect, useMemo, useRef, useState } from "react";
import { profile } from "./profile.js";
import { fallbackProjects } from "./fallbackProjects.js";
import { fetchProjects, sendMessage } from "./api.js";
import { imageFor, avatar } from "./images.js";

const SOURCE_LABEL = {
  frontend: "Stage 1 · data bundled in the frontend",
  local: "Stage 2 · data served by the Express API",
  supabase: "Stage 3 · data served from Supabase (Postgres)",
};

// "Who's watching?" profiles. Each one reorders the page for that visitor.
const WATCHERS = [
  { id: "recruiter", name: "Recruiter", color: "#2a6fdb", blurb: "Highlights and the resume", pick: (ps) => ps.filter((p) => p.featured) },
  { id: "developer", name: "Developer", color: "#e50914", blurb: "Tools and code", pick: (ps) => ps.filter((p) => p.category === "Developer Tools") },
  { id: "student", name: "Student", color: "#e5a50a", blurb: "Systems and study guides", pick: (ps) => ps.filter((p) => p.category === "Systems & Learning") },
];

const poster = (p) => `linear-gradient(145deg, ${p.color_from}, ${p.color_to})`;
const matchOf = (p) => 88 + ((p.id * 7) % 12);

/* A tile: real screenshot when we have one, typographic poster when we don't. */
function Art({ project, className = "" }) {
  const img = imageFor(project);
  if (img) return <img className={`art ${className}`} src={img} alt={`${project.title} screenshot`} loading="lazy" />;
  return (
    <div className={`art poster ${className}`} style={{ background: poster(project) }} aria-hidden="true">
      <span className="poster-letter">{project.title.trim()[0]}</span>
    </div>
  );
}

function ProfilePicker({ onPick }) {
  return (
    <div className="picker">
      <div className="picker-inner">
        <h1>Who's watching?</h1>
        <div className="picker-grid">
          {WATCHERS.map((w) => (
            <button key={w.id} className="profile-btn" onClick={() => onPick(w.id)}>
              <span className="profile-avatar" style={{ background: w.color }}>
                <img src={avatar} alt="" />
              </span>
              <span className="profile-name">{w.name}</span>
              <span className="profile-blurb">{w.blurb}</span>
            </button>
          ))}
        </div>
        <p className="picker-note">Pick one. It changes what you see first.</p>
      </div>
    </div>
  );
}

function Navbar({ watcher, onSwitch }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <nav className={`nav ${solid ? "solid" : ""}`}>
      <a className="logo" href="#top">SYED<span>FLIX</span></a>
      <div className="nav-links">
        <a href="#projects">Projects</a>
        <a href="#about">About</a>
        <a href="#skills">Skills</a>
        <a href="#episodes">Experience</a>
        <a href="#contact">Contact</a>
      </div>
      <button className="me" onClick={onSwitch} title="Switch profile">
        <span className="me-avatar" style={{ background: watcher.color }}><img src={avatar} alt="" /></span>
        <span className="me-name">{watcher.name}</span>
      </button>
    </nav>
  );
}

function Billboard({ items, onOpen }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % items.length), 8000);
    return () => clearInterval(t);
  }, [items.length]);
  const p = items[i];
  if (!p) return <header className="billboard" id="top" />;
  const img = imageFor(p);
  const play = p.live_url || p.repo_url;
  return (
    <header className="billboard" id="top">
      {items.map((it, idx) => (
        <div key={it.id} className={`bb-slide ${idx === i ? "on" : ""}`}>
          {imageFor(it) ? <img src={imageFor(it)} alt="" /> : <div className="bb-poster" style={{ background: poster(it) }}><span>{it.title.trim()[0]}</span></div>}
        </div>
      ))}
      <div className="bb-shade" />
      <div className="bb-content" key={p.id}>
        <span className="kicker">A {profile.name.split(" ")[0]} original</span>
        <h1>{p.title}</h1>
        <p className="meta"><b className="match">{matchOf(p)}% match</b><span>{p.year}</span><span className="pill">{p.category}</span></p>
        <p className="lead">{p.tagline} {p.description}</p>
        <div className="actions">
          <a className="btn light" href={play} target="_blank" rel="noreferrer">▶ {p.live_url ? "Play live" : "View code"}</a>
          <button className="btn glass" onClick={() => onOpen(p)}>More info</button>
        </div>
      </div>
      <div className="bb-dots">
        {items.map((it, idx) => <button key={it.id} className={idx === i ? "on" : ""} onClick={() => setI(idx)} aria-label={`Show ${it.title}`} />)}
      </div>
    </header>
  );
}

function Card({ project, onOpen }) {
  return (
    <button className="card" onClick={() => onOpen(project)}>
      <Art project={project} />
      <span className="card-shade" />
      <span className="card-title">{project.title}</span>
      <span className="card-more">
        <b className="match">{matchOf(project)}% match</b> · {project.year}
        <em>{(project.tags || []).slice(0, 3).join(" · ")}</em>
      </span>
    </button>
  );
}

function useScroller() {
  const ref = useRef(null);
  return [ref, (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.85, behavior: "smooth" })];
}

function Row({ title, projects, onOpen, top10 }) {
  const [ref, scroll] = useScroller();
  if (!projects.length) return null;
  return (
    <section className="row">
      <h2>{title}</h2>
      <div className="row-wrap">
        <button className="arrow left" aria-label="Scroll left" onClick={() => scroll(-1)}>‹</button>
        <div className="row-scroll" ref={ref}>
          {projects.map((p, idx) =>
            top10 ? (
              <div className="top-item" key={p.id}>
                <span className="rank">{idx + 1}</span>
                <Card project={p} onOpen={onOpen} />
              </div>
            ) : (
              <Card key={p.id} project={p} onOpen={onOpen} />
            )
          )}
        </div>
        <button className="arrow right" aria-label="Scroll right" onClick={() => scroll(1)}>›</button>
      </div>
    </section>
  );
}

function Modal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const on = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", on); document.body.style.overflow = ""; };
  }, [project, onClose]);
  if (!project) return null;
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-label={project.title} onClick={(e) => e.stopPropagation()}>
        <div className="modal-art">
          <Art project={project} />
          <div className="modal-shade" />
          <h3>{project.title}</h3>
          <button className="close" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">
          <p className="meta"><b className="match">{matchOf(project)}% match</b><span>{project.year}</span><span className="pill">{project.category}</span></p>
          <p className="tagline">{project.tagline}</p>
          <p>{project.description}</p>
          <div className="tags">{(project.tags || []).map((t) => <span key={t}>{t}</span>)}</div>
          <div className="actions">
            {project.live_url && <a className="btn light" href={project.live_url} target="_blank" rel="noreferrer">▶ Play live</a>}
            {project.repo_url && <a className="btn glass" href={project.repo_url} target="_blank" rel="noreferrer">Source on GitHub</a>}
          </div>
        </div>
      </div>
    </div>
  );
}

function About() {
  return (
    <section className="block about" id="about">
      <img className="about-photo" src={avatar} alt={profile.name} />
      <div>
        <h2>About</h2>
        <p className="about-text">{profile.about}</p>
        <div className="stats">
          {profile.stats.map((s) => (
            <div key={s.label}><b>{s.n}</b><span>{s.label}</span></div>
          ))}
        </div>
        <div className="actions">
          <a className="btn light" href={profile.resume} target="_blank" rel="noreferrer">Read the resume</a>
          <a className="btn glass" href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className="btn glass" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
  );
}

/* Skills styled as "Continue Watching": the red bar is how far through each one I am. */
function Skills() {
  return (
    <section className="row" id="skills">
      <h2>Continue learning</h2>
      <div className="row-scroll skills-row">
        {profile.skills.map((s) => (
          <div className="skill-card" key={s.name}>
            <span className="skill-name">{s.name}</span>
            <span className="skill-pct">{s.level}% watched</span>
            <div className="progress"><div style={{ width: `${s.level}%` }} /></div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Experience styled as an episode list. */
function Episodes() {
  return (
    <section className="block" id="episodes">
      <h2>Episodes</h2>
      <ol className="episodes">
        {profile.experience.map((e, idx) => (
          <li key={e.role}>
            <span className="ep-n">{idx + 1}</span>
            <div><strong>{e.role}</strong><span>{e.org}</span></div>
            <span className="ep-when">{e.when}</span>
          </li>
        ))}
      </ol>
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
          <p className="about-text">Have a project, a job, or a question? Write here. Your message goes through my API into my database.</p>
          <p className="links">
            <a href={`mailto:${profile.email}`}>{profile.email}</a><br />
            <a href={profile.website} target="_blank" rel="noreferrer">{profile.website.replace("https://", "")}</a>
          </p>
        </div>
        <form onSubmit={submit}>
          <input required placeholder="Your name" value={form.name} onChange={set("name")} />
          <input required type="email" placeholder="Your email" value={form.email} onChange={set("email")} />
          <textarea required rows="4" placeholder="Your message" value={form.message} onChange={set("message")} />
          <button className="btn light" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : "Send message"}</button>
          {state.status === "sent" && <p className="ok">Sent. Thank you, I'll reply soon.</p>}
          {state.status === "error" && <p className="err">{state.error}. Is the backend running?</p>}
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
  const [watcherId, setWatcherId] = useState(
    // ?as=developer skips the picker (handy for sharing a direct link)
    () => new URLSearchParams(location.search).get("as") || sessionStorage.getItem("watcher")
  );

  useEffect(() => {
    fetchProjects().then(({ projects, source }) => { setProjects(projects); setSource(source); setLoading(false); });
  }, []);

  const pick = (id) => { sessionStorage.setItem("watcher", id); setWatcherId(id); window.scrollTo(0, 0); };
  const switchProfile = () => { sessionStorage.removeItem("watcher"); setWatcherId(null); };

  const watcher = WATCHERS.find((w) => w.id === watcherId);
  const rows = useMemo(() => {
    const m = new Map();
    projects.forEach((p) => m.set(p.category, [...(m.get(p.category) || []), p]));
    return [...m.entries()];
  }, [projects]);

  if (!watcher) return <ProfilePicker onPick={pick} />;

  const featured = projects.filter((p) => p.featured);
  const forYou = watcher.pick(projects);
  const top10 = [...featured, ...projects.filter((p) => !p.featured)].slice(0, 10);

  return (
    <>
      <Navbar watcher={watcher} onSwitch={switchProfile} />
      <Billboard items={featured.length ? featured : projects.slice(0, 3)} onOpen={setOpen} />
      <main id="projects" className="rows">
        {loading && <p className="loading">Loading projects…</p>}
        <Row title={`Because you're watching as a ${watcher.name}`} projects={forYou} onOpen={setOpen} />
        <Row title="Top 10 projects right now" projects={top10} onOpen={setOpen} top10 />
        {rows.map(([cat, list]) => <Row key={cat} title={cat} projects={list} onOpen={setOpen} />)}
        <Skills />
      </main>
      <About />
      <Episodes />
      <Contact />
      <footer>
        <p>Made by {profile.name}. A class demo, not affiliated with any streaming service.</p>
        <p className={`source ${source}`}>{SOURCE_LABEL[source] || source}</p>
      </footer>
      <Modal project={open} onClose={() => setOpen(null)} />
    </>
  );
}
