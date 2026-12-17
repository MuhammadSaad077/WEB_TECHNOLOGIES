const router = require("express").Router();
const Product = require("../../models/Product");
const settings = require("../../config/settings");

async function summary(cart) {
  const products = await Product.find({ _id: { $in: cart.map(row => row.id) } });
  const items = [];
  for (const row of cart) {
    const product = products.find(p => p.id === row.id);
    if (product) items.push({ product, quantity: row.quantity, subtotal: product.price_cents * row.quantity });
  }
  return { items, total: items.reduce((sum, row) => sum + row.subtotal, 0) };
}

router.get("/", async (req, res) => {
  res.render("shop/cart", { title: "Your cart", ...await summary(req.cart) });
});

router.post("/:action/:id", async (req, res) => {
  const { action, id } = req.params;
  const row = req.cart.find(item => item.id === id);
  if (action === "remove") {
    req.cart = req.cart.filter(item => item.id !== id);
  } else {
    if (!["add", "set"].includes(action) || !await Product.exists({ _id: id })) {
      return res.status(404).send("Set not found.");
    }
    const amount = Number(req.body.quantity ?? 1);
    const quantity = amount + (action === "add" && row ? row.quantity : 0);
    if (!Number.isInteger(amount) || amount < 1 || quantity > 999) {
      return res.status(400).send("Use a quantity from 1 to 999.");
    }
    if (row) row.quantity = quantity;
    else req.cart.push({ id, quantity });
  }
  if (encodeURIComponent(JSON.stringify(req.cart)).length > 3600) {
    return res.status(400).send("Your cart is full.");
  }
  res.cookie("brickshop.cart", req.cart, {
    signed: true, sameSite: "strict", secure: settings.secure, httpOnly: true, maxAge: 30 * 86400000
  });
  if (req.is("application/json")) {
    return res.json({ count: req.cart.reduce((n, item) => n + item.quantity, 0) });
  }
  res.redirect(303, "/cart");
});
module.exports = { router, summary };
