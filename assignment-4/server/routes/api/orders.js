const router = require("express").Router();
const { ensureAuthenticated } = require("../../middlewares/auth");
const apiAuth = require("../../middlewares/apiAuth");
const { validateOrder } = require("../../middlewares/validate");
const { placeOrder, allOrders, updateStatus } = require("../../controllers/orders");
const Order = require("../../models/Order");

router.post("/", ensureAuthenticated, validateOrder, placeOrder);
router.get("/", apiAuth, async (req, res) => res.json(await allOrders()));
router.get("/:id", apiAuth, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user_id", "email name");
  if (!order) return res.status(404).json({ detail: "Order not found." });
  res.json(order);
});
router.put("/:id/status", apiAuth, async (req, res) => {
  const order = await updateStatus(req.params.id, req.body.status);
  if (!order) return res.status(404).json({ detail: "Order not found." });
  res.json(order);
});
module.exports = router;
