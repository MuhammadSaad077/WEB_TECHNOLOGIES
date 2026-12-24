const express = require("express");
const { randomBytes, scrypt, timingSafeEqual } = require("node:crypto");
const { promisify } = require("node:util");
const Customer = require("../models/Customer");
const router = express.Router();
const derive = promisify(scrypt);

function field(body, key) {
  return typeof body?.[key] === "string" ? body[key] : "";
}

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64);
  return salt + ":" + key.toString("hex");
}

async function verifyPassword(password, hash) {
  const [salt, stored] = hash.split(":");
  const key = await derive(password, salt, 64);
  const expected = Buffer.from(stored, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

function startSession(req, res, next, customer) {
  const cart = req.session.cart;
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.cart = cart || [];
    req.session.customer = { id: String(customer._id), name: customer.name };
    req.session.save(err => err ? next(err) : res.redirect("/"));
  });
}

function show(res, mode, error = "", name = "", email = "", status = 200) {
  return res.status(status).render("customer/auth", { mode, error, name, email });
}

router.get("/signup", (req, res) => req.session.customer ? res.redirect("/") : show(res, "signup"));
router.get("/login", (req, res) => req.session.customer ? res.redirect("/") : show(res, "login"));

router.post("/signup", async (req, res, next) => {
  const name = field(req.body, "name").trim();
  const email = field(req.body, "email").trim().toLowerCase();
  const password = field(req.body, "password");
  const confirm = field(req.body, "confirmPassword");
  const fail = message => show(res, "signup", message, name, email, 422);
  if (!name || name.length > 80 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid name and email.");
  if (password.length < 8 || password.length > 128) return fail("Password must contain 8 to 128 characters.");
  if (password !== confirm) return fail("Passwords do not match.");
  if (await Customer.exists({ email })) return fail("This email is already registered.");
  try {
    const customer = await Customer.create({ name, email, passwordHash: await hashPassword(password) });
    startSession(req, res, next, customer);
  } catch (err) {
    if (err.code === 11000) return fail("This email is already registered.");
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  const email = field(req.body, "email").trim().toLowerCase();
  const password = field(req.body, "password");
  const fail = () => show(res, "login", "Incorrect email or password.", "", email, 401);
  if (!email || email.length > 254 || !password || password.length > 128) return fail();
  const customer = await Customer.findOne({ email }).select("+passwordHash");
  if (!customer || !await verifyPassword(password, customer.passwordHash)) return fail();
  startSession(req, res, next, customer);
});

router.post("/logout", (req, res, next) => {
  const cart = req.session.cart;
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.cart = cart || [];
    req.session.save(err => err ? next(err) : res.redirect("/"));
  });
});

module.exports = router;
