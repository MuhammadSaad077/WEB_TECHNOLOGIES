const router = require("express").Router();
const auth = require("../controllers/auth");
const { credentials } = require("../middleware/validate");
const { loadUser } = require("../middleware/auth");

router.post("/register", credentials, auth.register);
router.post("/login", credentials, auth.login);
router.get("/me", loadUser, auth.me);
router.post("/logout", auth.logout);

module.exports = router;
