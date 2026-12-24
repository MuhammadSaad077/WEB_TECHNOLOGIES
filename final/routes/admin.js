const express = require("express");
const requireAdmin = require("../middleware/requireAdmin");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const router = express.Router();

router.get("/login", (req, res) => {
  if (req.session.isAdmin) return res.redirect("/admin/products");
  res.render("admin/login", { loginError: "" });
});

router.post("/login", (req, res, next) => {
  if (req.body?.password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).render("admin/login", {
      loginError: "Incorrect password"
    });
  }

  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.isAdmin = true;
    req.session.save(err => {
      if (err) return next(err);
      res.redirect("/admin/products");
    });
  });
});

router.use(requireAdmin);

router.post("/logout", (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie("brickshop.sid");
    res.redirect("/admin/login");
  });
});

const categories = Product.schema.path("category").enumValues;

function formValues(body = {}) {
  const values = {};
  for (const field of ["name", "price", "category", "image", "description", "stock"]) {
    values[field] = typeof body[field] === "string" ? body[field] : "";
  }
  return values;
}

function showForm(res, product, errors, status = 200) {
  return res.status(status).render("admin/form", {
    product, errors, categories
  });
}

function notFound(res) {
  return res.status(404).render("error", {
    title: "Product not found", status: 404,
    message: "The product you are looking for could not be found."
  });
}

router.get("/products", async (req, res) => {
  const products = await Product.find().sort({ name: 1 });
  res.render("admin/products", { products });
});

router.get("/products/new", (req, res) => {
  showForm(res, { name: "", price: "", category: "", image: "", description: "", stock: 10 }, []);
});

router.post("/products", async (req, res, next) => {
  const values = formValues(req.body);
  try {
    await Product.create(values);
    req.flash("success", "Product created");
    res.redirect("/admin/products");
  } catch (error) {
    if (error.name !== "ValidationError") return next(error);
    showForm(res, values, Object.values(error.errors).map(item => item.message), 422);
  }
});

router.get("/products/:id/edit", async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) return notFound(res);
  const product = await Product.findById(id);
  if (!product) return notFound(res);
  showForm(res, product, []);
});

router.post("/products/:id", async (req, res, next) => {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) return notFound(res);
  if (!await Product.exists({ _id: id })) return notFound(res);
  const values = formValues(req.body);
  try {
    // Validate the full form first so cast errors and all other field errors are shown together.
    await new Product(values).validate();
    const product = await Product.findByIdAndUpdate(id, values, {
      runValidators: true, new: true
    });
    if (!product) return notFound(res);
    req.flash("success", "Product updated");
    res.redirect("/admin/products");
  } catch (error) {
    if (error.name !== "ValidationError") return next(error);
    showForm(res, { ...values, _id: id }, Object.values(error.errors).map(item => item.message), 422);
  }
});

router.post("/products/:id/delete", async (req, res) => {
  const id = req.params.id;
  if (!mongoose.isObjectIdOrHexString(id)) return notFound(res);
  const product = await Product.findByIdAndDelete(id);
  if (!product) return notFound(res);
  req.flash("success", "Product deleted");
  res.redirect("/admin/products");
});

module.exports = router;
