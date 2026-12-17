const bcrypt = require("bcryptjs");
const User = require("../models/User");

async function register(req, res) {
  const { email, password } = req.body;
  if (bcrypt.truncates(password)) {
    return res.status(400).json({ detail: "Use a password of at most 72 bytes." });
  }
  const password_hash = await bcrypt.hash(password, 12);
  await User.create({ email, password_hash });
  res.status(201).json({ email });
}

async function login(req, res, next) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password_hash");
  if (!user || !await user.matches(password)) {
    return res.status(401).json({ detail: "Incorrect email or password." });
  }
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.userId = user.id;
    res.json({ email: user.email });
  });
}

function me(req, res) {
  res.json({ email: req.user?.email ?? null });
}

function logout(req, res, next) {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie("brickshop.sid").status(204).end();
  });
}

module.exports = { register, login, me, logout };
