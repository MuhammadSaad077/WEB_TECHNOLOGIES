const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

function getCart(req) {
  return req.session.cart || [];
}

function readQuantity(value) {
  const quantity = typeof value === "string" ? Number(value) : NaN;
  return Number.isSafeInteger(quantity) && quantity > 0 ? quantity : null;
}

function availableStock(product) {
  return Math.max(0, Math.floor(product.stock));
}

async function findProduct(id) {
  return mongoose.isObjectIdOrHexString(id) ? Product.findById(id) : null;
}

function cartError(req, res, message) {
  req.flash("error", message);
  return res.redirect("/cart");
}

router.get("/", async (req, res) => {
  const cart = getCart(req);
  const products = cart.length
    ? await Product.find({ _id: { $in: cart.map(item => item.productId) } })
    : [];
  const items = [];
  const notices = [];
  let totalCents = 0;

  for (const item of cart) {
    const product = products.find(p => String(p._id) === item.productId);
    if (!product || availableStock(product) === 0) {
      notices.push("An unavailable product has been removed from your cart.");
      continue;
    }
    const quantity = Math.min(item.quantity, availableStock(product));
    if (quantity !== item.quantity) {
      notices.push(product.name + " quantity was adjusted to the available stock.");
    }
    const subtotalCents = Math.round(product.price * 100) * quantity;
    items.push({ product, quantity, subtotalCents });
    totalCents += subtotalCents;
  }

  // Refresh the cart when products are deleted or their stock changes.
  if (notices.length) {
    req.session.cart = items.map(item => ({
      productId: String(item.product._id), quantity: item.quantity
    }));
    res.locals.cartCount = items.reduce((sum, item) => sum + item.quantity, 0);
  }
  res.render("cart", { items, totalCents, notices });
});

router.post("/add", async (req, res) => {
  const quantity = readQuantity(req.body?.quantity);
  const product = await findProduct(req.body?.productId);
  if (!product) return cartError(req, res, "Product not found.");
  if (!quantity) return cartError(req, res, "Enter a valid quantity.");

  const cart = getCart(req);
  const productId = String(product._id);
  const item = cart.find(line => line.productId === productId);
  const newQuantity = (item ? item.quantity : 0) + quantity;
  if (newQuantity > availableStock(product)) {
    return cartError(req, res, "Not enough stock for this quantity.");
  }

  if (item) item.quantity = newQuantity;
  else cart.push({ productId, quantity });
  req.session.cart = cart;
  req.flash("success", product.name + " added to cart.");
  res.redirect("/cart");
});

router.post("/:id/update", async (req, res) => {
  const cart = getCart(req);
  const item = cart.find(line => line.productId === req.params.id);
  if (!item) return cartError(req, res, "Item not found in your cart.");

  const product = await findProduct(req.params.id);
  const quantity = readQuantity(req.body?.quantity);
  if (!product || !quantity || quantity > availableStock(product)) {
    return cartError(req, res, "Enter a valid quantity within the available stock.");
  }
  item.quantity = quantity;
  req.session.cart = cart;
  req.flash("success", "Cart updated.");
  res.redirect("/cart");
});

router.post("/:id/remove", (req, res) => {
  const cart = getCart(req);
  req.session.cart = cart.filter(item => item.productId !== req.params.id);
  req.flash("success", "Item removed from cart.");
  res.redirect("/cart");
});

module.exports = router;
