const mongoose = require("mongoose");
const slugify = require("slugify");

const schema = new mongoose.Schema({
  _id: String,
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, unique: true, sparse: true },
  description: { type: String, required: true, maxlength: 1500 },
  price_cents: { type: Number, min: 0, max: 100000000, required: true, validate: Number.isInteger },
  category: { type: String, ref: "Category", required: true },
  featured: { type: Boolean, default: false },
  image: { type: String, default: "brick_box.jpg" }
}, { timestamps: true });

schema.pre("validate", function () {
  this.slug = slugify(this.name || "", { lower: true, strict: true });
  if (!this.slug) this.invalidate("name", "Use a descriptive product name.");
});
module.exports = mongoose.model("Product", schema);
