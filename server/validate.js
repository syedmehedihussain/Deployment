// Whitelist + clean incoming project data. Anything not listed here is ignored.
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const url = (v) => {
  const s = str(v, 300);
  return s === "" || /^https?:\/\//i.test(s) ? s : null; // null = invalid
};

export function cleanProject(body = {}, { partial = false } = {}) {
  const out = {};
  const has = (k) => body[k] !== undefined;

  if (!partial || has("title")) out.title = str(body.title, 80);
  if (!partial || has("category")) out.category = str(body.category, 40);
  if (!partial || has("tagline")) out.tagline = str(body.tagline, 160);
  if (!partial || has("description")) out.description = str(body.description, 800);
  if (!partial || has("emoji")) out.emoji = str(body.emoji, 8);

  for (const k of ["color_from", "color_to"]) {
    if (!partial || has(k)) {
      const c = str(body[k], 7);
      out[k] = /^#[0-9a-f]{6}$/i.test(c) ? c : k === "color_from" ? "#e50914" : "#141414";
    }
  }
  if (!partial || has("tags")) {
    const raw = Array.isArray(body.tags) ? body.tags : String(body.tags || "").split(",");
    out.tags = raw.map((t) => str(t, 30)).filter(Boolean).slice(0, 8);
  }
  if (!partial || has("year")) out.year = Number.isInteger(+body.year) ? +body.year : new Date().getFullYear();
  if (!partial || has("sort_order")) out.sort_order = Number.isInteger(+body.sort_order) ? +body.sort_order : 0;
  if (!partial || has("featured")) out.featured = body.featured === true || body.featured === "true";

  for (const k of ["live_url", "repo_url"]) {
    if (!partial || has(k)) {
      const u = url(body[k]);
      if (u === null) return { error: `${k} must start with http:// or https://` };
      out[k] = u;
    }
  }
  if (!partial && (!out.title || !out.category)) return { error: "Title and category are required" };
  if (partial && ("title" in out && !out.title)) return { error: "Title can't be empty" };
  return { value: out };
}
