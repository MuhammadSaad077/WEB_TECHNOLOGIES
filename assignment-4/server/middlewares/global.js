const Category = require("../models/Category");
const { validItem } = require("./validate");

module.exports = async function globals(req, res, next) {
  const saved = req.signedCookies["brickshop.cart"];
  req.cart = Array.isArray(saved) ? saved.filter(validItem) : [];
  res.locals.cartCount = req.cart.reduce((sum, row) => sum + row.quantity, 0);
  res.locals.user = req.user || null;
  res.locals.euros = cents => "€" + (cents / 100).toFixed(2);
  res.locals.categories = await Category.find().sort("name");
  res.locals.flash = req.session.flash;
  if (req.session.flash) delete req.session.flash;
  res.set("Cache-Control", "no-store");
  next();
};
