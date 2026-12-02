# 🎬 PortfolioFlix: from `localhost` to live on the internet

A Netflix-style portfolio built to teach **deployment**. You start with a frontend on your laptop and end with a real, public, three-tier app:

```
 Browser ──▶ Vercel (React frontend) ──▶ Render (Express API) ──▶ Supabase (Postgres)
```

| Stage | What we do | Where it runs |
|-------|-----------|---------------|
| 1 | Run the **frontend** only | `localhost:5173` |
| 2 | Add the **backend** (Express API) | `localhost:4000` |
| 3 | Add the **database** (Supabase) | Supabase cloud |
| 4 | **Deploy** everything | Vercel + Render + Supabase |

The site opens with a "Who's watching?" profile picker (Recruiter / Developer / Student) that reorders the page, then a rotating billboard, a Top 10 row, real screenshots of the live projects, skills as "Continue learning" and experience as "Episodes". Add `?as=developer` to the URL to skip the picker.

The app has a footer badge that tells you which stage you're in (🟡 frontend, 🔵 backend file, 🟢 Supabase). It's a great "it worked!" moment during the demo.

> Free tiers are enough for everything here. No credit card needed for Vercel, Render (free web service) or Supabase (free project).

---

## 📁 Project structure

```
Deployment/
├── client/                  # React + Vite frontend  → deploys to Vercel
│   ├── src/
│   │   ├── profile.js           ← your name, bio, skills (EDIT ME)
│   │   ├── fallbackProjects.js  ← Stage 1 data
│   │   ├── images.js            ← which project has which screenshot
│   │   ├── api.js               ← talks to the backend
│   ├── public/img/              ← screenshots + avatar
│   │   ├── App.jsx, styles.css
│   └── .env.example
├── server/                  # Node + Express API      → deploys to Render
│   ├── index.js                 ← routes (public + admin)
│   ├── auth.js, store.js, validate.js
│   ├── data.js                  ← Stage 2 data
│   └── .env.example
├── supabase/
│   └── schema.sql           # tables + seed data     → run in Supabase
└── README.md
```

---

## ✅ Prerequisites

- [Node.js](https://nodejs.org) 18 or newer (`node -v`)
- [Git](https://git-scm.com) and a free [GitHub](https://github.com) account
- Free accounts on [Vercel](https://vercel.com), [Render](https://render.com) and [Supabase](https://supabase.com). Sign up with **"Continue with GitHub"**, it makes deploys one click.

---

## 🧩 Stage 1: Frontend only

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173**. The site works with no backend: the projects come from `client/src/fallbackProjects.js`. The footer badge is 🟡 *bundled in frontend*.

**Make it yours:** edit `client/src/profile.js` (name, bio, skills, links) and `client/src/fallbackProjects.js` (your projects). Save, and the browser updates instantly.

> 💡 **Talking point:** `npm run dev` is a *development* server. For production we run `npm run build`, which produces optimized static files in `client/dist`. That's what Vercel will serve.

---

## 🧩 Stage 2: Add the backend

Open a **second terminal**:

```bash
cd server
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
npm run dev
```

Check it: open **http://localhost:4000/api/projects**. You'll see JSON.

Now point the frontend at it:

```bash
cd client
cp .env.example .env        # contains VITE_API_URL=http://localhost:4000
```

Restart `npm run dev` in `client/` (Vite reads `.env` only at startup) and refresh the page. The badge turns 🔵 *backend JSON file*. Try the **Contact form**: it hits `POST /api/messages` (check the server terminal, you'll see the message logged).

> 💡 **Talking points:** environment variables (`.env`), what an API is, why the frontend and backend are separate apps, and what **CORS** is. Try changing `ALLOWED_ORIGINS` in `server/.env` to something else and watch the browser block the request.

---

## 🧩 Stage 3: Add the database (Supabase)

### 3.1 Create the project
1. Go to <https://supabase.com/dashboard> → **New project**.
2. Name it `portfolioflix`, choose a strong database password (save it), pick the region closest to you → **Create**. Wait ~1 minute.

### 3.2 Create the tables
1. In the left sidebar open **SQL Editor** → **New query**.
2. Paste the whole contents of [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
3. Open **Table Editor**. You'll see `projects` (filled with data) and `messages` (empty).

### 3.3 Get your keys
**Project Settings → API** (or **API Keys**) and copy:
- **Project URL** → `SUPABASE_URL`
- **`service_role` secret key** → `SUPABASE_SERVICE_ROLE_KEY`

> ⚠️ The `service_role` key bypasses all security rules. It lives **only** on the server (`.env` locally, Render env vars in production). **Never** put it in the frontend and **never** commit it to GitHub.

### 3.4 Connect the backend
Edit `server/.env`:

```env
ALLOWED_ORIGINS=http://localhost:5173
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...your-secret...
```

Restart the server. The log says `data source: supabase` and the frontend badge turns 🟢 *Supabase database*.

**Prove it's real:** edit a project title in Supabase's Table Editor and refresh the site. Then send a message through the contact form and watch it appear in the `messages` table.

---

## 🔑 Admin panel: edit the database from the browser

Open **http://localhost:5173/admin** (on the live site: `https://your-site.vercel.app/admin`).

1. Set `ADMIN_PASSWORD` in `server/.env` and restart the server. With no password set, the admin is switched off.
2. Sign in. Two tabs:
   - **Queries**: every message sent from the contact form. Reply by email or delete.
   - **Projects**: add, edit, delete, reorder (`Order`), and mark projects as featured. The public site updates on refresh.
3. The header shows whether you are in **Supabase mode** (permanent) or **memory mode** (resets when the server restarts).

How it's secured (good class discussion):
- The password lives only in an environment variable, never in code or Git.
- Login returns a signed token that expires after 8 hours. Every `/api/admin/*` request must carry it.
- 5 wrong passwords from one IP locks login for 15 minutes.
- The server validates and cleans every field before saving.
- The frontend never gets the `service_role` key. Only the server talks to the database.

---

## 🚀 Stage 4: Deploy everything

**Order matters.** Database is already live → deploy backend → deploy frontend → tell the backend about the frontend's URL.

### 4.1 Push the code to GitHub
Create an empty repo on GitHub (e.g. `portfolioflix`, no README), then from the project root:

```bash
git init
git add .
git commit -m "PortfolioFlix"
git branch -M main
git remote add origin https://github.com/<your-username>/portfolioflix.git
git push -u origin main
```

Check on GitHub that **`.env` files are NOT there** (only `.env.example`). `.gitignore` already handles this.

### 4.2 Deploy the backend on Render
1. <https://dashboard.render.com> → **New +** → **Web Service** → connect your GitHub repo.
2. Fill in:

   | Setting | Value |
   |---|---|
   | Name | `portfolioflix-api` |
   | Root Directory | `server` |
   | Runtime | Node |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | Free |

3. Under **Environment Variables** add:

   | Key | Value |
   |---|---|
   | `SUPABASE_URL` | your project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | your service_role key |
   | `ALLOWED_ORIGINS` | `http://localhost:5173` *(we'll add the Vercel URL in step 4.4)* |
   | `ADMIN_PASSWORD` | a long, unique password for `/admin` (see the Admin panel section) |

4. **Create Web Service.** After a few minutes you get a URL like `https://portfolioflix-api.onrender.com`.
5. Test it: open `https://portfolioflix-api.onrender.com/api/health`. You should see `{"ok":true,"source":"supabase"}`. ✅

> ⏱️ **Free tier note:** Render free services sleep after ~15 minutes without traffic, and the first request afterwards takes 30–60 seconds to wake it. **Before a demo, open `/api/health` a minute early.** The frontend falls back to bundled data in the meantime so it never looks broken.

### 4.3 Deploy the frontend on Vercel
1. <https://vercel.com/new> → import the same GitHub repo.
2. Configure:

   | Setting | Value |
   |---|---|
   | Framework Preset | Vite (auto-detected) |
   | Root Directory | `client` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |

3. Open **Environment Variables** and add:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://portfolioflix-api.onrender.com` *(your Render URL, no trailing slash)* |

4. **Deploy.** You get `https://portfolioflix-xxxx.vercel.app`. 🎉

> 💡 Vite bakes `VITE_*` variables into the code **at build time**. If you change one later, you must **Redeploy** in Vercel.

### 4.4 Connect the two (CORS)
The backend currently only trusts `localhost`. Tell it about your live frontend:

1. Render → your service → **Environment** → edit `ALLOWED_ORIGINS`:
   ```
   http://localhost:5173,https://portfolioflix-xxxx.vercel.app
   ```
   (no trailing slash, comma-separated, no spaces needed)
2. Save. Render redeploys automatically.

### 4.5 Test the live site
- [ ] Open your Vercel URL. Projects load, footer badge is 🟢 *Supabase*.
- [ ] Click a project card. The modal opens.
- [ ] Send a message through the contact form → it appears in Supabase `messages`.
- [ ] Open it on your phone. 📱

**You are live!** From now on, every `git push` to `main` **automatically redeploys** both Vercel and Render. That's CI/CD, and you didn't write a single config file.

---

## 🔁 Everyday workflow after deployment

```bash
# change something...
git add .
git commit -m "Update projects"
git push          # Vercel + Render rebuild automatically
```

Want a custom domain? Vercel → Project → **Settings → Domains** → add yours and follow the DNS instructions.

---

## 🧯 Troubleshooting

| Symptom | Cause / Fix |
|---|---|
| Footer badge stays 🟡 on the live site | Frontend can't reach the API. Check `VITE_API_URL` in Vercel (no trailing slash), then **Redeploy**. Make sure the Render service is awake. |
| Browser console: `blocked by CORS policy` | Your Vercel URL is missing from `ALLOWED_ORIGINS` on Render. It must match exactly (`https://`, no trailing slash). |
| First load takes ~1 minute | Render free instance was asleep. Wait, or hit `/api/health` first. |
| Badge is 🔵 not 🟢 in production | `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` missing or mistyped on Render. Check the Render logs. |
| `Database error` / empty projects | You didn't run `schema.sql`, or the table is empty. Re-run it in the SQL Editor. |
| Changed `.env` but nothing happens locally | Restart the dev server. Env vars are read at startup. |
| Vercel build fails: "no package.json" | **Root Directory** must be `client` (and `server` on Render). |
| Vercel 404 on `/admin` | `client/vercel.json` must be deployed (it rewrites every path to `index.html`). Check Root Directory is `client`. |
| Admin says "Admin is disabled" | `ADMIN_PASSWORD` isn't set on the server. Add it and restart / redeploy. |
| Admin changes disappear | You are in memory mode (no Supabase keys). Connect Supabase for permanent changes. |
| `git push` rejected | Remote repo isn't empty. Create it without README/license, or `git pull --rebase origin main` first. |

Read the logs: **Render → Logs**, **Vercel → Deployments → (click one) → Logs**, **Supabase → Logs**. Reading logs is the #1 deployment skill.

---

## 🔐 Security checklist (teach this!)

- ✅ Secrets only in environment variables, never in Git.
- ✅ `service_role` key only on the server.
- ✅ Row Level Security is **on** for both tables (see `schema.sql`).
- ✅ CORS limited to known origins.
- ✅ Server validates and trims input before saving.
- 🔜 Next-level ideas: rate-limit the contact form, add auth for an admin page, add Supabase Storage for project screenshots.

---

## 🎓 Demo script for the instructor (≈ 60–75 min)

1. **Hook (3 min):** show the finished live site on a phone. "By the end you'll have this, with your own URL."
2. **Stage 1 (10 min):** `npm run dev`, edit `profile.js`, watch it hot-reload. Explain dev vs. build.
3. **Stage 2 (15 min):** start the API, show raw JSON, connect the frontend, badge turns blue. Demo a CORS error on purpose.
4. **Stage 3 (15 min):** create the Supabase project, run the SQL, paste keys, badge turns green. Submit the contact form, show the row.
5. **Stage 4 (25 min):** GitHub → Render → Vercel → CORS fix. Students deploy **their own** copy while you walk around.
6. **Wrap (5 min):** push one tiny change and watch it auto-deploy.

**Student challenge:** replace the projects with your own, change the accent colour (`--red` in `styles.css`), deploy, and share your URL in the class chat.

---

## 🛠️ Tech used

React 18 · Vite · Express · Supabase (Postgres) · Vercel · Render
