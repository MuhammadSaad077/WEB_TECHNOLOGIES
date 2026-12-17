const router = require("express").Router();
const Order = require("../../models/Order");
const { allOrders, updateStatus } = require("../../controllers/orders");

router.get("/", async (req, res) => {
  res.render("admin/orders", { title: "Orders", orders: await allOrders() });
});
router.get("/:id", async (req, res, next) => {
  const order = await Order.findById(req.params.id).populate("user_id", "email name");
  if (!order) return next();
  res.render("admin/order", { title: "Order " + order.id.slice(-8), order });
});
router.post("/:id/status", async (req, res) => {
  await updateStatus(req.params.id, req.body.status);
  req.session.flash = "Order updated.";
  res.redirect(303, "/admin/orders/" + req.params.id);
});
module.exports = router;
