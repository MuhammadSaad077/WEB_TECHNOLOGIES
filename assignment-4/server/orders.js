const orders = require("express").Router();
const { requireUser, emailPattern } = require("./auth");
const phonePattern = /^(0|\+92[ -]?)3[0-9]{2}[ -]?[0-9]{7}$/;

function hasFields(value, fields) {
  return value && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key));
}

function validItem(item) {
  return hasFields(item, ["id", "quantity"]) && typeof item.id === "string" &&
    item.id.length > 0 && item.id.length <= 64 && Number.isInteger(item.quantity) &&
    item.quantity >= 1 && item.quantity <= 999;
}

function validDelivery(info) {
  const limits = { name: 100, email: 254, phone: 20, address: 500 };
  if (!hasFields(info, Object.keys(limits))) return false;
  for (const [key, max] of Object.entries(limits)) {
    if (typeof info[key] !== "string") return false;
    info[key] = info[key].trim();
    if (!info[key] || info[key].length > max) return false;
  }
  return emailPattern.test(info.email) && phonePattern.test(info.phone);
}

orders.post("/", requireUser, async (req, res) => {
  const { items, delivery } = req.body || {};
  if (!hasFields(req.body, ["items", "delivery"]) || !Array.isArray(items) ||
      items.length < 1 || items.length > 100 || !items.every(validItem) ||
      !validDelivery(delivery)) {
    return res.status(400).json({ detail: "Check your cart and delivery details." });
  }
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length) {
    return res.status(400).json({ detail: "Combine duplicate items into one quantity." });
  }

  // Accept only IDs and quantities. Read prices from MongoDB in one query.
  const db = req.app.locals.db;
  const products = await db.collection("products").find({ _id: { $in: ids } }).toArray();
  if (products.length !== ids.length) {
    return res.status(404).json({ detail: "One of the products is no longer available." });
  }
  const prices = new Map(products.map(p => [p._id, p.price_cents]));
  const lines = items.map(item => ({ ...item, unit_cents: prices.get(item.id) }));
  const total = lines.reduce((sum, row) => sum + row.quantity * row.unit_cents, 0);

  const result = await db.collection("orders").insertOne({
    user_id: req.user._id, items: lines, total_cents: total,
    currency: "EUR", delivery, created_at: new Date()
  });
  res.status(201).json({ order_id: result.insertedId.toString(), total_cents: total });
});

module.exports = orders;
