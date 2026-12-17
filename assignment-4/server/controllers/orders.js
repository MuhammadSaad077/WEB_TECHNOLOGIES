const Product = require("../models/product");
const Order = require("../models/order");

async function placeOrder(req, res) {
  const db = req.app.locals.db;
  const { items, delivery } = req.body;
  // Use current database prices even if the cart was saved on an earlier visit.
  const products = await Product.findPrices(db, items.map(item => item.id));
  if (products.length !== items.length) {
    return res.status(404).json({ detail: "One of the products is no longer available." });
  }
  const prices = new Map(products.map(p => [p._id, p.price_cents]));
  const lines = items.map(item => ({ ...item, unit_cents: prices.get(item.id) }));
  const receipt = await Order.create(db, req.user._id, lines, delivery);
  res.status(201).json(receipt);
}

module.exports = { placeOrder };
