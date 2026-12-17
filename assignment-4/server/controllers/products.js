const Product = require("../models/Product");

function publicProduct(product) {
  return {
    id: product.id, name: product.name, category: product.category,
    price: product.price_cents / 100, image: product.image, description: product.description
  };
}

async function list(req, res) {
  const products = await Product.find();
  res.json(products.map(publicProduct));
}

async function detail(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ detail: "Product not found." });
  res.json(publicProduct(product));
}
module.exports = { list, detail };
