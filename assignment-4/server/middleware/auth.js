const Session = require("../models/session");
const User = require("../models/user");

const cookie = "brickshop_session";

async function loadUser(req, res, next) {
  const db = req.app.locals.db;
  const session = await Session.findActive(db, req.cookies[cookie]);
  req.user = session ? await User.findProfile(db, session.user_id) : null;
  next();
}

function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ detail: "Sign in to place an order." });
  next();
}

module.exports = { cookie, loadUser, requireUser };
