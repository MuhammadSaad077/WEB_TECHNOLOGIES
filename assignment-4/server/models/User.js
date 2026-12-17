const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true, select: false }
});

userSchema.methods.matches = function (password) {
  // Keep accounts created before the change to bcrypt usable.
  if (this.password_hash.startsWith("$argon2")) {
    return require("argon2").verify(this.password_hash, password);
  }
  return !bcrypt.truncates(password) && bcrypt.compare(password, this.password_hash);
};
module.exports = mongoose.model("User", userSchema);
