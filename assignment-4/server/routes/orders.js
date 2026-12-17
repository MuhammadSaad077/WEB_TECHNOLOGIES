const router = require("express").Router();
const { loadUser, requireUser } = require("../middleware/auth");
const { validateOrder } = require("../middleware/validate");
const { placeOrder } = require("../controllers/orders");

router.post("/", loadUser, requireUser, validateOrder, placeOrder);

module.exports = router;
