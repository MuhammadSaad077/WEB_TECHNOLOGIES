const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    _id: false,
    id: { type: String, ref: "Product", required: true },
    name: String,
    quantity: { type: Number, min: 1, max: 999 },
    unit_cents: Number
  }],
  delivery: { name: String, email: String, phone: String, address: String },
  total_cents: { type: Number, required: true },
  currency: { type: String, default: "EUR" },
  created_at: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Order", orderSchema);
