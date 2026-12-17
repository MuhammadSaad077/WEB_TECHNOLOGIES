const router = require("express").Router();
const { credentials } = require("../../middlewares/validate");
const auth = require("../../controllers/auth");

function destination(url) {
  return ["/admin", "/checkout", "/orders"].includes(url) ? url : "/";
}

for (const mode of ["login", "register"]) {
  router.get("/" + mode, (req, res) => {
    res.render("auth/form", {
      title: mode === "login" ? "Sign in" : "Create account",
      mode, destination: destination(req.query.next)
    });
  });
}
router.post("/register", credentials, async (req, res) => {
  await auth.register(req.body);
  req.session.flash = "Account created. Sign in to continue.";
  res.redirect(303, "/auth/login?next=" + encodeURIComponent(destination(req.body.next)));
});
router.post("/login", credentials, async (req, res) => {
  const user = await auth.verify(req.body);
  await auth.startSession(req, user);
  req.session.flash = "Welcome back, " + (user.name || user.email) + ".";
  res.redirect(303, destination(req.body.next));
});
router.post("/logout", (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie("brickshop.sid").redirect(303, "/");
  });
});
module.exports = router;
