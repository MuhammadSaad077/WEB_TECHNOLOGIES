const argon2 = require("argon2");
const User = require("../models/user");
const Session = require("../models/session");
const { cookie } = require("../middleware/auth");

async function register(req, res) {
  const { email, password } = req.body;
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  try {
    await User.create(req.app.locals.db, email, passwordHash);
    res.status(201).json({ email });
  } catch (error) {
    if (error.code !== 11000) throw error;
    res.status(409).json({ detail: "Email already registered. Sign in instead." });
  }
}

async function login(req, res) {
  const { email, password } = req.body;
  const db = req.app.locals.db;
  const account = await User.findByEmail(db, email);
  if (!account || !(await argon2.verify(account.password_hash, password))) {
    return res.status(401).json({ detail: "Incorrect email or password." });
  }
  await Session.revoke(db, req.cookies[cookie]);
  const token = await Session.create(db, account._id);
  res.cookie(cookie, token, {
    path: "/api", httpOnly: true, sameSite: "strict", maxAge: Session.lifetime,
    secure: process.env.COOKIE_SECURE === "1"
  });
  res.json({ email });
}

function me(req, res) {
  res.json({ email: req.user?.email ?? null });
}

async function logout(req, res) {
  await Session.revoke(req.app.locals.db, req.cookies[cookie]);
  res.clearCookie(cookie, { path: "/api" }).status(204).end();
}

module.exports = { register, login, me, logout };
