const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { jwtSecret } = require("../config/settings");

function profile(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

async function register({ name, email, password }) {
  const user = new User({ name: typeof name === "string" ? name : email.split("@")[0], email });
  await user.setPassword(password);
  return user.save();
}

async function verify({ email, password }) {
  const user = await User.findOne({ email }).select("+password_hash");
  if (!user || !await user.matches(password)) {
    throw Object.assign(new Error("Incorrect email or password."), { status: 401 });
  }
  return user;
}

function token(user) {
  return jwt.sign({ user: { id: user.id, role: user.role, version: user.version } },
    jwtSecret, { expiresIn: "10h" });
}

async function changePassword(user, { currentPassword, newPassword }) {
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" ||
      newPassword.trim().length < 8 || newPassword === currentPassword) {
    throw Object.assign(new Error("Choose a different password with at least 8 characters."), { status: 400 });
  }
  const account = await verify({ email: user.email, password: currentPassword });
  await account.setPassword(newPassword);
  account.version += 1;
  await account.save();
  return account.version;
}

function startSession(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) return reject(error);
      req.session.userId = user.id;
      req.session.version = user.version;
      resolve();
    });
  });
}

module.exports = { profile, register, verify, token, changePassword, startSession };
