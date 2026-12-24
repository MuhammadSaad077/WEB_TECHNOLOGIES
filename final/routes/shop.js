const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

router.get("/", async (req, res) => {
  const products = await Product.find();
  const featured = await Product.findOne({ name: "Eiffel Tower" });
  res.render("index", { products, featured });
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
