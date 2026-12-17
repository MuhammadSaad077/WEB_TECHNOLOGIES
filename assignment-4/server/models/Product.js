const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  _id: String,
  name: { type: String, required: true },
  category: { type: String, required: true },
  price_cents: { type: Number, min: 0, required: true, validate: Number.isSafeInteger },
  image: { type: String, required: true },
  description: String
});
module.exports = mongoose.model("Product", productSchema);
