const router = require("express").Router();
const Product = require("../../models/Product");
const User = require("../../models/User");
const Order = require("../../models/Order");
const { changePassword } = require("../../controllers/auth");

router.use((req, res, next) => {
  res.locals.layout = "admin-layout";
  next();
});
router.get("/", async (req, res) => {
  const [products, users, orders] = await Promise.all([
    Product.countDocuments(), User.countDocuments(), Order.countDocuments()
  ]);
  res.render("admin/dashboard", { title: "Overview", products, users, orders });
});
router.use("/products", require("./products"));
router.use("/categories", require("./categories"));
router.use("/orders", require("./orders"));
router.get("/change-password", (req, res) => res.render("admin/password", { title: "Change password" }));
router.post("/change-password", async (req, res) => {
  req.session.version = await changePassword(req.user, req.body);
  req.session.flash = "Password updated.";
  res.redirect(303, "/admin");
});
module.exports = router;
