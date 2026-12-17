const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    _id: false, id: { type: String, ref: "Product", required: true },
    name: String, quantity: { type: Number, min: 1, max: 999 }, unit_cents: Number
  }],
  delivery: { name: String, email: String, phone: String, address: String, city: String, zip: String },
  total_cents: { type: Number, required: true },
  currency: { type: String, default: "EUR" },
  status: { type: String, enum: ["pending", "shipped", "delivered", "cancelled"], default: "pending" }
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } });

module.exports = mongoose.model("Order", schema);
