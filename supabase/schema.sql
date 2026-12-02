-- PortfolioFlix database schema + seed data.
-- Run this in Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists public.projects (
  id          bigint generated always as identity primary key,
  title       text not null,
  tagline     text,
  description text,
  category    text not null,
  emoji       text,
  color_from  text,
  color_to    text,
  tags        text[] default '{}',
  year        int,
  featured    boolean default false,
  live_url    text,
  repo_url    text,
  sort_order  int default 0
);

create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  name       text not null,
  email      text not null,
  message    text not null,
  created_at timestamptz default now()
);

-- Row Level Security: lock both tables so the public (anon) key can't touch them.
-- Our backend uses the service_role key, which bypasses RLS.
alter table public.projects enable row level security;
alter table public.messages enable row level security;

-- Optional: let anyone READ projects directly (handy for later lessons).
drop policy if exists "projects are public to read" on public.projects;
create policy "projects are public to read" on public.projects for select using (true);

-- Seed data (re-running this file will not duplicate it).
truncate public.projects restart identity;
insert into public.projects
  (title, tagline, description, category, emoji, color_from, color_to, tags, year, featured, live_url, repo_url, sort_order)
values
  ('MedVault', 'Scattered paper, one living health record.', 'Photograph a paper lab report and get a searchable medical record. Gemini extracts the structured data, Supabase row-level security keeps it private to you.', 'AI & Health', '🩺', '#11998e', '#38ef7d', array['Next.js', 'TypeScript', 'Supabase', 'Gemini'], 2026, true, '', 'https://github.com/syedmehedihussain/MedVault', 1),
  ('AI Medical Interpreter (Mita)', 'Doctor and patient, in two languages, live.', 'Real-time speech-to-speech interpreter between a doctor and a Bangla-speaking patient. It flags doubtful output instead of hiding it.', 'AI & Health', '🗣️', '#2193b0', '#6dd5ed', array['JavaScript', 'FastAPI', 'Gemini', 'NLLB-200'], 2026, true, 'https://ai-medical-interpreter-brown.vercel.app', 'https://github.com/syedmehedihussain/AI-Medical-Interpreter', 2),
  ('ClauseGuard', 'Contract review with honest risk ratings.', 'AI contract-review assistant that rates clauses Low, Medium or High risk, or abstains. Built in a four-hour final and won 3rd place at the Intra-IUB AI Hackathon 2026.', 'AI & Health', '⚖️', '#654ea3', '#eaafc8', array['Next.js', 'Supabase', 'pgvector', 'Gemini'], 2026, false, '', 'https://github.com/syedmehedihussain', 3),
  ('Cherry', 'Claude Code, with a plan.', 'A local workspace that drives Claude Code to survey, document and build your projects. Every edit waits for your approval.', 'Developer Tools', '🍒', '#ff512f', '#dd2476', array['JavaScript', 'Claude Code'], 2026, true, 'https://syedmehedihussain.github.io/cherry/', 'https://github.com/syedmehedihussain/cherry', 4),
  ('cctop', 'A terminal dashboard for Claude Code.', 'Plan limits, token usage, live sessions, your projects and machine health, all in one terminal screen.', 'Developer Tools', '📟', '#232526', '#414345', array['Python', 'Linux', 'TUI'], 2026, false, 'https://syedmehedihussain.github.io/cctop/', 'https://github.com/syedmehedihussain/cctop', 5),
  ('sysdash', 'Your Linux machine on one quiet screen.', 'Shows system state and lets you look back at what happened. Press a button and Claude checks the system read-only and explains it.', 'Developer Tools', '🖥️', '#0f2027', '#2c5364', array['Python', 'Linux'], 2026, false, '', 'https://github.com/syedmehedihussain/sysdash', 6),
  ('IWE', 'Integrated Writing Environment.', 'A markdown workspace with a built-in PTY terminal and Git panel, packaged as a lightweight desktop app. MIT licensed.', 'Developer Tools', '✍️', '#f7971e', '#ffd200', array['TypeScript', 'Desktop', 'Git'], 2026, false, '', 'https://github.com/syedmehedihussain/IWE', 7),
  ('Writers Lab', 'A local desk for papers and theses.', 'AI-likelihood, similarity and reference checks and a guarded humanizer. Works with Claude, ChatGPT or Gemini.', 'Developer Tools', '📝', '#42275a', '#734b6d', array['Python', 'AI'], 2026, false, '', 'https://github.com/syedmehedihussain/writers-lab-public', 8),
  ('VERA', 'Volunteer Emergency Response Alliance.', 'An information system that centralizes emergency assistance in Bangladesh. Co-founded with Mahmudul Hasan Joy; I led the system analysis and design.', 'Systems & Learning', '🚑', '#e50914', '#8e0000', array['Next.js', 'FastAPI', 'PostgreSQL', 'Leaflet'], 2026, false, '', 'https://github.com/syedmehedihussain', 9),
  ('Sentinel', 'Tamper-evident enclosure dashboard.', 'Live web dashboard for an ESP32-C6 device with reed, light and touch sensors that detect tampering. A CSE216L hardware lab project.', 'Systems & Learning', '🔐', '#1d976c', '#93f9b9', array['ESP32', 'IoT', 'HTML'], 2026, false, '', 'https://github.com/syedmehedihussain/Sentinel', 10),
  ('System Design Crash Course', 'A full course in system analysis and design.', 'A rebuilt archive of a complete course, written as a browsable site.', 'Systems & Learning', '📐', '#4568dc', '#b06ab3', array['MDX', 'Astro'], 2026, false, 'https://syedmehedihussain.github.io/system-design-crash-course/', 'https://github.com/syedmehedihussain/system-design-crash-course', 11),
  ('Compiler Midterm Stepper', 'Study guide you can click through.', 'Interactive walkthrough of ambiguity, left recursion, FIRST/FOLLOW and LL(1) parsing for CSE313.', 'Systems & Learning', '🧩', '#3a7bd5', '#00d2ff', array['HTML', 'JavaScript'], 2026, false, 'https://syedmehedihussain.github.io/cse313-midterm-stepper/', 'https://github.com/syedmehedihussain/cse313-midterm-stepper', 12),
  ('SANDBOX', 'A browser runner for AI-built mini-apps.', 'Runs AI-generated mini-apps behind seven layers of sandboxing, entirely in the browser.', 'Web Apps', '📦', '#06beb6', '#48b1bf', array['React', 'TypeScript', 'Vite', 'IndexedDB'], 2026, false, '', 'https://github.com/syedmehedihussain/sandbox-website', 13),
  ('The Daily Abstract', 'A broadsheet of recent research.', 'A newspaper-style site for research summaries and a blog.', 'Web Apps', '📰', '#bdc3c7', '#2c3e50', array['Astro'], 2026, false, '', 'https://github.com/syedmehedihussain/thedailyabstract', 14),
  ('SSH Portfolio', 'A portfolio you can visit from a terminal.', 'Connect over SSH and browse the portfolio without a browser.', 'Web Apps', '💻', '#0f0c29', '#302b63', array['Node.js', 'SSH'], 2026, false, '', 'https://github.com/syedmehedihussain/ssh-portfolio', 15),
  ('Dhaka Treasures', 'Minimal e-commerce website.', 'A clean storefront built for a small business client.', 'Web Apps', '🛍️', '#ee9ca7', '#ffdde1', array['JavaScript', 'Freelance'], 2026, false, '', 'https://github.com/syedmehedihussain/website-dhakatreasures', 16);
