const Product = require("../models/Product");
const Order = require("../models/Order");

async function placeOrder(req, res) {
  const { items, delivery } = req.body;
  const sets = await Product.find({ _id: { $in: items.map(item => item.id) } });
  if (sets.length !== items.length) {
    return res.status(404).json({ detail: "One of the sets is no longer available." });
  }
  const byId = new Map(sets.map(p => [p.id, p]));
  const lines = items.map(({ id, quantity }) => ({
    id, quantity, name: byId.get(id).name, unit_cents: byId.get(id).price_cents
  }));
  const total = lines.reduce((sum, row) => sum + row.quantity * row.unit_cents, 0);
  const order = await Order.create({ user_id: req.user.id, delivery, items: lines, total_cents: total });
  res.status(201).json({ order_id: order.id, total_cents: total });
}

module.exports = { placeOrder };
