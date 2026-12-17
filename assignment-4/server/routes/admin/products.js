const router = require("express").Router();
const Product = require("../../models/Product");
const { saveProduct } = require("../../controllers/products");
const upload = require("../../middlewares/upload");

router.get("/", async (req, res) => {
  res.render("admin/products", { title: "Products", sets: await Product.find().sort("name") });
});
router.get("/new", (req, res) => res.render("admin/product", { title: "Add product", p: {} }));
router.get("/edit/:id", async (req, res, next) => {
  const p = await Product.findById(req.params.id);
  if (!p) return next();
  res.render("admin/product", { title: "Edit product", p });
});
router.post(["/", "/edit/:id"], upload, async (req, res) => {
  await saveProduct(req.params.id, { ...req.body, featured: !!req.body.featured }, req.file);
  req.session.flash = "Product saved.";
  res.redirect(303, "/admin/products");
});
router.post("/delete/:id", async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.session.flash = "Product removed.";
  res.redirect(303, "/admin/products");
});
module.exports = router;
