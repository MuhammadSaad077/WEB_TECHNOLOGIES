const userAuth = require("./userAuth");

function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ detail: "Administrator access required." });
  next();
}
module.exports = [userAuth, adminOnly];
