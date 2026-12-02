// Tiny admin auth: one password (env var) -> short-lived signed token.
// No extra libraries: just Node's built-in crypto.
import crypto from "node:crypto";

const PASSWORD = process.env.ADMIN_PASSWORD || "";
const SECRET = process.env.ADMIN_TOKEN_SECRET || crypto.createHash("sha256").update("token:" + PASSWORD).digest("hex");
const TTL_MS = 8 * 60 * 60 * 1000; // tokens last 8 hours

export const adminEnabled = PASSWORD.length > 0;

const sign = (payload) => crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
const safeEqual = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

export const checkPassword = (attempt) => adminEnabled && safeEqual(attempt ?? "", PASSWORD);

export function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function verifyToken(token = "") {
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()).exp > Date.now();
  } catch {
    return false;
  }
}

// Express middleware: protects a route.
export function requireAdmin(req, res, next) {
  if (!adminEnabled) return res.status(503).json({ error: "Admin is disabled. Set ADMIN_PASSWORD on the server." });
  const token = (req.headers.authorization || "").replace(/^Bearer /, "");
  if (!verifyToken(token)) return res.status(401).json({ error: "Please log in again" });
  next();
}

// Very small login rate limit: 5 wrong passwords per IP per 15 minutes.
const fails = new Map();
export function loginAllowed(ip) {
  const f = fails.get(ip);
  return !f || f.until < Date.now() || f.count < 5;
}
export function recordLogin(ip, ok) {
  if (ok) return fails.delete(ip);
  const f = fails.get(ip);
  fails.set(ip, f && f.until > Date.now() ? { count: f.count + 1, until: f.until } : { count: 1, until: Date.now() + 15 * 60 * 1000 });
}
