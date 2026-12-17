const router = require("express").Router();
const products = require("../../controllers/products");

router.get("/", products.list);
router.get("/:id", products.detail);

module.exports = router;
