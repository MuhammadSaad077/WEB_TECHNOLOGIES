const router = require("express").Router();
const { loadUser, requireUser } = require("../../middlewares/auth");
const { validateOrder } = require("../../middlewares/validate");
const { placeOrder } = require("../../controllers/orders");

router.post("/", loadUser, requireUser, validateOrder, placeOrder);

module.exports = router;
