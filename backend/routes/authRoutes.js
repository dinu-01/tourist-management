const router = require("express").Router();
const { auth } = require("../middleware/auth");
const authController = require("../controllers/authController");

router.post("/register", authController.register);
router.post("/login", authController.login);

// ✅ ADD THIS
router.get("/me", auth, authController.me);

module.exports = router;