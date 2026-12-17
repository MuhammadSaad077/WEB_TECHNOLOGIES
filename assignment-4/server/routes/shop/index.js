const router = require("express").Router();
const Product = require("../../models/Product");
const Order = require("../../models/Order");
const { catalog } = require("../../controllers/products");
const { ensureAuthenticated } = require("../../middlewares/auth");
const { summary } = require("./cart");

router.get("/", async (req, res) => {
  const featured = await Product.find({ featured: true }).sort("name").limit(8);
  res.render("index", { title: "Build your collection", featured });
});

router.get(["/shop", "/shop/category/:slug"], async (req, res) => {
  const category = req.params.slug || "";
  const search = String(req.query.search || "").slice(0, 100);
  const results = await catalog({ category, search, page: req.query.page });
  res.render("shop/index", { title: "Shop sets", category, search, ...results });
});

router.get("/product/:slug", async (req, res, next) => {
  const product = await Product.findOne({ slug: req.params.slug });
  if (!product) return next();
  res.render("shop/product", { title: product.name, product });
});
router.get("/checkout", ensureAuthenticated, async (req, res) => {
  res.render("shop/checkout", { title: "Checkout", ...await summary(req.cart) });
});
router.get("/orders", ensureAuthenticated, async (req, res) => {
  const orders = await Order.find({ user_id: req.user.id }).sort("-created_at");
  res.render("shop/orders", { title: "My orders", orders });
});

// Bookmarks from the HTML version of Assignment 4.
router.get("/product.html", async (req, res, next) => {
  const item = await Product.findById(String(req.query.id || "paris"));
  if (!item) return next();
  res.redirect("/product/" + item.slug);
});
for (const [page, url] of Object.entries({
  index: "/", cart: "/cart", checkout: "/checkout", login: "/auth/login", register: "/auth/register"
})) router.get("/" + page + ".html", (req, res) => res.redirect(url));

module.exports = router;
