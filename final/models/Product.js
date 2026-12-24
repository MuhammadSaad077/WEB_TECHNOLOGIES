const mongoose = require("mongoose");

const categories = [
  "LEGO Icons", "LEGO Star Wars", "LEGO Botanicals", "LEGO Technic",
  "LEGO Harry Potter", "LEGO Architecture", "LEGO Speed Champions", "LEGO Classic"
];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  category: { type: String, required: true, enum: categories },
  image: { type: String, default: "" },
  description: { type: String, default: "" },
  stock: { type: Number, min: 0, default: 10, required: true }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
