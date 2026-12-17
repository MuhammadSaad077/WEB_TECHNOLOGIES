const router = require("express").Router();
const Product = require("../../models/Product");
const { publicProduct, detail, saveProduct } = require("../../controllers/products");
const apiAuth = require("../../middlewares/apiAuth");
const upload = require("../../middlewares/upload");

router.get("/", async (req, res) => {
  const filter = req.query.featured === "true" ? { featured: true } : {};
  const sets = await Product.find(filter).populate("category").sort("name");
  res.json(sets.map(publicProduct));
});
router.get("/:id", detail);
router.post("/", apiAuth, upload, async (req, res) => {
  res.status(201).json(publicProduct(await saveProduct(null, req.body, req.file)));
});
router.put("/:id", apiAuth, upload, async (req, res) => {
  res.json(publicProduct(await saveProduct(req.params.id, req.body, req.file)));
});
router.delete("/:id", apiAuth, async (req, res) => {
  const removed = await Product.findByIdAndDelete(req.params.id);
  if (!removed) return res.status(404).json({ detail: "Product not found." });
  res.status(204).end();
});
module.exports = router;
