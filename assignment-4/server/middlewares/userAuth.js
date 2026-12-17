const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { jwtSecret } = require("../config/settings");

module.exports = async function userAuth(req, res, next) {
  const token = req.get("x-auth-token") || req.get("authorization")?.replace(/^Bearer /i, "");
  let identity;
  try {
    identity = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] }).user;
  } catch {
    return res.status(401).json({ detail: "Please sign in again." });
  }
  const user = await User.findById(identity.id);
  if (!user || user.version !== identity.version) {
    return res.status(401).json({ detail: "Session expired." });
  }
  req.user = user;
  next();
};
