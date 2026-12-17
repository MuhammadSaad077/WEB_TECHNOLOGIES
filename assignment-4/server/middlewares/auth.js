const User = require("../models/User");

async function loadUser(req, res, next) {
  if (req.session.userId) {
    const user = await User.findById(req.session.userId);
    if (user && user.version === req.session.version) req.user = user;
  }
  next();
}

function ensureAuthenticated(req, res, next) {
  if (req.user) return next();
  if (req.originalUrl.startsWith("/api/")) {
    return res.status(401).json({ detail: "Sign in to place an order." });
  }
  res.redirect("/auth/login?next=" + encodeURIComponent(req.originalUrl));
}

function ensureAdmin(req, res, next) {
  if (req.user?.role === "admin") return next();
  res.status(403).send("Administrator access required.");
}

module.exports = { loadUser, ensureAuthenticated, ensureAdmin };
