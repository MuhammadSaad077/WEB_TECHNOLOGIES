const router = require("express").Router();
const Category = require("../../models/Category");
const Product = require("../../models/Product");
const Order = require("../../models/Order");
const userAuth = require("../../middlewares/userAuth");
const { credentials, validItem } = require("../../middlewares/validate");
const { catalog, publicProduct, detail } = require("../../controllers/products");
const { placeOrder } = require("../../controllers/orders");
const auth = require("../../controllers/auth");

router.post("/register", credentials, async (req, res) => {
  const user = await auth.register(req.body);
  res.status(201).json({ token: auth.token(user), user: auth.profile(user) });
});
router.post("/login", credentials, async (req, res) => {
  const user = await auth.verify(req.body);
  res.json({ token: auth.token(user), user: auth.profile(user) });
});
router.get("/me", userAuth, (req, res) => res.json(auth.profile(req.user)));
router.get("/home", async (req, res) => {
  const [categories, featured] = await Promise.all([
    Category.find().sort("name"), Product.find({ featured: true }).limit(8)
  ]);
  res.json({ categories, featured: featured.map(publicProduct) });
});
router.get("/products", async (req, res) => res.json(await catalog(req.query)));
router.get("/products/:id", detail);
router.get("/orders", userAuth, async (req, res) => {
  res.json(await Order.find({ user_id: req.user.id }).sort("-created_at"));
});
router.post("/orders", userAuth, async (req, res) => {
  const { items, shippingInfo } = req.body || {};
  if (!Array.isArray(items) || !items.length || items.length > 100 ||
      !["address", "city", "zip"].every(k => typeof shippingInfo?.[k] === "string" &&
        shippingInfo[k].trim() && shippingInfo[k].length <= 250)) {
    return res.status(400).json({ detail: "Check your cart and address." });
  }
  const rows = items.map(i => ({ id: i?.productId, quantity: i?.quantity }));
  if (!rows.every(validItem) || new Set(rows.map(i => i.id)).size !== rows.length) {
    return res.status(400).json({ detail: "Invalid product or quantity." });
  }
  const { address, city, zip } = shippingInfo;
  req.shopToken = true;
  req.body = { items: rows, delivery: { name: req.user.name, email: req.user.email, address, city, zip } };
  await placeOrder(req, res);
});
module.exports = router;
