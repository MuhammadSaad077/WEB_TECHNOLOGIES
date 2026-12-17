const mongoose = require("mongoose");
const slugify = require("slugify");

// The existing products use category names as their keys.
const schema = new mongoose.Schema({
  _id: String,
  name: { type: String, required: true, trim: true, maxlength: 50 },
  description: { type: String, maxlength: 500, default: "" },
  slug: { type: String, unique: true, required: true }
}, { timestamps: true });

schema.pre("validate", function () {
  this._id = this.name;
  this.slug = slugify(this.name || "", { lower: true, strict: true });
});
module.exports = mongoose.model("Category", schema);
