const express = require("express");
const requireAdmin = require("../middleware/requireAdmin");
const router = express.Router();

router.get("/login", (req, res) => {
  if (req.session.isAdmin) return res.redirect("/admin/products");
  res.render("admin/login", { loginError: "" });
});

router.post("/login", (req, res, next) => {
  if (req.body.password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).render("admin/login", {
      loginError: "Incorrect password"
    });
  }

  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.isAdmin = true;
    req.session.save(err => {
      if (err) return next(err);
      res.redirect("/admin/products");
    });
  });
});

router.use(requireAdmin);

router.post("/logout", (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie("brickshop.sid");
    res.redirect("/admin/login");
  });
});

router.get("/products", (req, res) => res.render("admin/products", { products: [] }));

module.exports = router;
