const User = require("../models/User");

async function loadUser(req, res, next) {
  if (req.session.userId) req.user = await User.findById(req.session.userId);
  next();
}

function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ detail: "Sign in to place an order." });
  next();
}

module.exports = { loadUser, requireUser };
