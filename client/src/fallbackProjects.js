// STAGE 1 data: lives inside the frontend.
// Once the backend is running, the app loads projects from the API instead
// and only uses this list if the API can't be reached.
// Projects come from https://github.com/syedmehedihussain and the resume site.
const GH = "https://github.com/syedmehedihussain";
const p = (id, title, tagline, description, category, emoji, from, to, tags, year, featured, live, repo) => ({
  id, title, tagline, description, category, emoji,
  color_from: from, color_to: to, tags, year, featured,
  live_url: live, repo_url: repo,
});

export const fallbackProjects = [
  p(1, "MedVault", "Scattered paper, one living health record.",
    "Photograph a paper lab report and get a searchable medical record. Gemini extracts the structured data, Supabase row-level security keeps it private to you.",
    "AI & Health", "🩺", "#11998e", "#38ef7d", ["Next.js", "TypeScript", "Supabase", "Gemini"], 2026, true, "", `${GH}/MedVault`),
  p(2, "AI Medical Interpreter (Mita)", "Doctor and patient, in two languages, live.",
    "Real-time speech-to-speech interpreter between a doctor and a Bangla-speaking patient. It flags doubtful output instead of hiding it.",
    "AI & Health", "🗣️", "#2193b0", "#6dd5ed", ["JavaScript", "FastAPI", "Gemini", "NLLB-200"], 2026, true,
    "https://ai-medical-interpreter-brown.vercel.app", `${GH}/AI-Medical-Interpreter`),
  p(3, "ClauseGuard", "Contract review with honest risk ratings.",
    "AI contract-review assistant that rates clauses Low, Medium or High risk, or abstains. Built in a four-hour final and won 3rd place at the Intra-IUB AI Hackathon 2026.",
    "AI & Health", "⚖️", "#654ea3", "#eaafc8", ["Next.js", "Supabase", "pgvector", "Gemini"], 2026, false, "", GH),

  p(4, "Cherry", "Claude Code, with a plan.",
    "A local workspace that drives Claude Code to survey, document and build your projects. Every edit waits for your approval.",
    "Developer Tools", "🍒", "#ff512f", "#dd2476", ["JavaScript", "Claude Code"], 2026, true,
    "https://syedmehedihussain.github.io/cherry/", `${GH}/cherry`),
  p(5, "cctop", "A terminal dashboard for Claude Code.",
    "Plan limits, token usage, live sessions, your projects and machine health, all in one terminal screen.",
    "Developer Tools", "📟", "#232526", "#414345", ["Python", "Linux", "TUI"], 2026, false,
    "https://syedmehedihussain.github.io/cctop/", `${GH}/cctop`),
  p(6, "sysdash", "Your Linux machine on one quiet screen.",
    "Shows system state and lets you look back at what happened. Press a button and Claude checks the system read-only and explains it.",
    "Developer Tools", "🖥️", "#0f2027", "#2c5364", ["Python", "Linux"], 2026, false, "", `${GH}/sysdash`),
  p(7, "IWE", "Integrated Writing Environment.",
    "A markdown workspace with a built-in PTY terminal and Git panel, packaged as a lightweight desktop app. MIT licensed.",
    "Developer Tools", "✍️", "#f7971e", "#ffd200", ["TypeScript", "Desktop", "Git"], 2026, false, "", `${GH}/IWE`),
  p(8, "Writers Lab", "A local desk for papers and theses.",
    "AI-likelihood, similarity and reference checks and a guarded humanizer. Works with Claude, ChatGPT or Gemini.",
    "Developer Tools", "📝", "#42275a", "#734b6d", ["Python", "AI"], 2026, false, "", `${GH}/writers-lab-public`),

  p(9, "VERA", "Volunteer Emergency Response Alliance.",
    "An information system that centralizes emergency assistance in Bangladesh. Co-founded with Mahmudul Hasan Joy; I led the system analysis and design.",
    "Systems & Learning", "🚑", "#e50914", "#8e0000", ["Next.js", "FastAPI", "PostgreSQL", "Leaflet"], 2026, false, "", GH),
  p(10, "Sentinel", "Tamper-evident enclosure dashboard.",
    "Live web dashboard for an ESP32-C6 device with reed, light and touch sensors that detect tampering. A CSE216L hardware lab project.",
    "Systems & Learning", "🔐", "#1d976c", "#93f9b9", ["ESP32", "IoT", "HTML"], 2026, false, "", `${GH}/Sentinel`),
  p(11, "System Design Crash Course", "A full course in system analysis and design.",
    "A rebuilt archive of a complete course, written as a browsable site.",
    "Systems & Learning", "📐", "#4568dc", "#b06ab3", ["MDX", "Astro"], 2026, false,
    "https://syedmehedihussain.github.io/system-design-crash-course/", `${GH}/system-design-crash-course`),
  p(12, "Compiler Midterm Stepper", "Study guide you can click through.",
    "Interactive walkthrough of ambiguity, left recursion, FIRST/FOLLOW and LL(1) parsing for CSE313.",
    "Systems & Learning", "🧩", "#3a7bd5", "#00d2ff", ["HTML", "JavaScript"], 2026, false,
    "https://syedmehedihussain.github.io/cse313-midterm-stepper/", `${GH}/cse313-midterm-stepper`),

  p(13, "SANDBOX", "A browser runner for AI-built mini-apps.",
    "Runs AI-generated mini-apps behind seven layers of sandboxing, entirely in the browser.",
    "Web Apps", "📦", "#06beb6", "#48b1bf", ["React", "TypeScript", "Vite", "IndexedDB"], 2026, false, "", `${GH}/sandbox-website`),
  p(14, "The Daily Abstract", "A broadsheet of recent research.",
    "A newspaper-style site for research summaries and a blog.",
    "Web Apps", "📰", "#bdc3c7", "#2c3e50", ["Astro"], 2026, false, "", `${GH}/thedailyabstract`),
  p(15, "SSH Portfolio", "A portfolio you can visit from a terminal.",
    "Connect over SSH and browse the portfolio without a browser.",
    "Web Apps", "💻", "#0f0c29", "#302b63", ["Node.js", "SSH"], 2026, false, "", `${GH}/ssh-portfolio`),
  p(16, "Dhaka Treasures", "Minimal e-commerce website.",
    "A clean storefront built for a small business client.",
    "Web Apps", "🛍️", "#ee9ca7", "#ffdde1", ["JavaScript", "Freelance"], 2026, false, "", `${GH}/website-dhakatreasures`),
];
