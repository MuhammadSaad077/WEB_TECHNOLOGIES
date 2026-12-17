const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const schema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 100 },
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true, select: false },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  version: { type: Number, default: 0 }
}, { timestamps: true });

schema.methods.matches = function (password) {
  // Existing BrickShop customers can still sign in using their original hash.
  if (this.password_hash.startsWith("$argon2")) {
    return require("argon2").verify(this.password_hash, password);
  }
  return !bcrypt.truncates(password) && bcrypt.compare(password, this.password_hash);
};
schema.methods.setPassword = async function (password) {
  if (bcrypt.truncates(password)) {
    throw Object.assign(new Error("Use a password up to 72 bytes."), { status: 400 });
  }
  this.password_hash = await bcrypt.hash(password, 12);
};
module.exports = mongoose.model("User", schema);
