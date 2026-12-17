const router = require("express").Router();
const auth = require("../../controllers/auth");
const { credentials } = require("../../middlewares/validate");
const apiAuth = require("../../middlewares/apiAuth");

// The storefront uses a session. The React panel requests an admin JWT.
router.post("/register", credentials, async (req, res) => {
  const user = await auth.register(req.body);
  res.status(201).json({ email: user.email });
});
router.post("/login", credentials, async (req, res) => {
  const user = await auth.verify(req.body);
  await auth.startSession(req, user);
  res.json({ email: user.email });
});
router.get("/me", (req, res) => res.json({ email: req.user?.email ?? null }));
router.post("/logout", (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie("brickshop.sid").status(204).end();
  });
});
router.post("/", credentials, async (req, res) => {
  const user = await auth.verify(req.body);
  if (user.role !== "admin") return res.status(403).json({ detail: "Administrator access required." });
  res.json({ token: auth.token(user), user: auth.profile(user) });
});
router.post("/change-password", apiAuth, async (req, res) => {
  await auth.changePassword(req.user, req.body);
  res.json({ msg: "Password changed. Sign in again." });
});
module.exports = router;
