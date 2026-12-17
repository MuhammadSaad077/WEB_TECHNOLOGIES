const Product = require("../models/product");

function publicProduct(p) {
  return {
    id: p._id, name: p.name, category: p.category, price: p.price_cents / 100,
    image: p.image, description: p.description
  };
}

async function list(req, res) {
  const products = await Product.findAll(req.app.locals.db);
  res.json(products.map(publicProduct));
}

async function detail(req, res) {
  const product = await Product.findById(req.app.locals.db, req.params.id);
  if (!product) return res.status(404).json({ detail: "Product not found." });
  res.json(publicProduct(product));
}

module.exports = { list, detail };
