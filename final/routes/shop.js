const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { S, L } = require("../numbers");
const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

router.get("/", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const category = typeof req.query.category === "string" ? req.query.category : "";
  const sort = ["price_asc", "price_desc", "newest"].includes(req.query.sort)
    ? req.query.sort : "newest";
  const filter = {};
  if (q) filter.name = { $regex: escapeRegex(q), $options: "i" };
  if (category) filter.category = category;

  const sortOptions = {
    price_asc: { price: 1, _id: 1 },
    price_desc: { price: -1, _id: 1 },
    newest: { createdAt: -1, _id: -1 }
  };
  const total = await Product.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / S));
  const requested = Number(req.query.page);
  const page = Number.isSafeInteger(requested) && requested >= 1
    ? Math.min(requested, totalPages) : 1;

  const products = await Product.find(filter)
    .sort(sortOptions[sort])
    .skip((page - 1) * S)
    .limit(S);
  const categories = (await Product.distinct("category")).sort();
  const featured = await Product.findOne({ name: "Eiffel Tower" });

  function pageUrl(number) {
    return "/?" + new URLSearchParams({ q, category, sort, page: number }) + "#products";
  }
  res.render("index", {
    products, featured, q, category, categories, sort,
    total, page, totalPages, pageUrl, L
  });
});

router.get("/products/:id", async (req, res) => {
  const id = req.params.id;
  const product = mongoose.isObjectIdOrHexString(id)
    ? await Product.findById(id)
    : null;
  if (!product) {
    return res.status(404).render("error", {
      title: "Product not found", status: 404,
      message: "The product you are looking for could not be found."
    });
  }
  res.render("product", { product });
});

module.exports = router;
