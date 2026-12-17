const router = require("express").Router();
const auth = require("../../controllers/auth");
const { credentials } = require("../../middlewares/validate");
const { loadUser } = require("../../middlewares/auth");

router.post("/register", credentials, auth.register);
router.post("/login", credentials, auth.login);
router.get("/me", loadUser, auth.me);
router.post("/logout", auth.logout);

module.exports = router;
