const router = require("express").Router();
const Category = require("../../models/Category");
const { deleteCategory } = require("../../controllers/products");
const apiAuth = require("../../middlewares/apiAuth");

router.get("/", async (req, res) => res.json(await Category.find().sort("name")));
router.post("/", apiAuth, async (req, res) => {
  const { name, description } = req.body;
  res.status(201).json(await Category.create({ name, description }));
});
router.delete("/:id", apiAuth, async (req, res) => {
  if (!await deleteCategory(req.params.id)) return res.status(404).json({ detail: "Category not found." });
  res.status(204).end();
});
module.exports = router;
