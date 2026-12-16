const express = require("express");
const crypto = require("node:crypto");
const argon2 = require("argon2");
const auth = express.Router();
const cookie = "brickshop_session";
const lifetime = 8 * 60 * 60 * 1000;
const emailPattern = /^[^\s@.]+(?:\.[^\s@.]+)*@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

function credentials(req, res, next) {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim()) ||
      typeof password !== "string" || !password.trim() || password.length < 8 ||
      password.length > 128) {
    return res.status(400).json({ detail: "Use a valid email and an 8–128 character password." });
  }
  req.body.email = email.trim().toLowerCase();
  next();
}

function digest(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function clearSession(req) {
  const token = req.cookies[cookie];
  if (typeof token === "string") {
    await req.app.locals.db.collection("sessions").deleteOne({ _id: digest(token) });
  }
}

async function currentUser(req) {
  const token = req.cookies[cookie];
  if (typeof token !== "string") return null;
  const db = req.app.locals.db;
  // TTL cleanup is asynchronous, so also check expiry on every lookup.
  const session = await db.collection("sessions").findOne({
    _id: digest(token), expires_at: { $gt: new Date() }
  });
  if (!session) return null;
  return db.collection("users").findOne({ _id: session.user_id }, { projection: { email: 1 } });
}

async function requireUser(req, res, next) {
  req.user = await currentUser(req);
  if (!req.user) return res.status(401).json({ detail: "Sign in to place an order." });
  next();
}

auth.post("/register", credentials, async (req, res) => {
  const { email, password } = req.body;
  const password_hash = await argon2.hash(password, { type: argon2.argon2id });
  try {
    await req.app.locals.db.collection("users").insertOne({ email, password_hash });
    res.status(201).json({ email });
  } catch (error) {
    if (error.code !== 11000) throw error;
    res.status(409).json({ detail: "Email already registered. Sign in instead." });
  }
});

auth.post("/login", credentials, async (req, res) => {
  const { email, password } = req.body;
  const db = req.app.locals.db;
  const account = await db.collection("users").findOne({ email });
  if (!account || !(await argon2.verify(account.password_hash, password))) {
    return res.status(401).json({ detail: "Incorrect email or password." });
  }
  await clearSession(req);
  const token = crypto.randomBytes(32).toString("base64url");
  await db.collection("sessions").insertOne({
    _id: digest(token), user_id: account._id, expires_at: new Date(Date.now() + lifetime)
  });
  res.cookie(cookie, token, {
    path: "/api", httpOnly: true, sameSite: "strict", maxAge: lifetime,
    secure: process.env.COOKIE_SECURE === "1"
  });
  res.json({ email });
});

auth.get("/me", async (req, res) => {
  const user = await currentUser(req);
  res.json({ email: user?.email ?? null });
});

auth.post("/logout", async (req, res) => {
  await clearSession(req);
  res.clearCookie(cookie, { path: "/api" }).status(204).end();
});

module.exports = { auth, requireUser, emailPattern };
