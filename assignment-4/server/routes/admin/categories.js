const router = require("express").Router();
const Category = require("../../models/Category");
const { deleteCategory } = require("../../controllers/products");

router.get(["/", "/new"], (req, res) => res.render("admin/categories", { title: "Categories" }));
router.post("/", async (req, res) => {
  const { name, description } = req.body;
  await Category.create({ name, description });
  req.session.flash = "Category added.";
  res.redirect(303, "/admin/categories");
});
router.post("/delete/:id", async (req, res) => {
  await deleteCategory(req.params.id);
  req.session.flash = "Category removed.";
  res.redirect(303, "/admin/categories");
});
module.exports = router;
