const router = require("express").Router();
const { auth } = require("../middleware/auth");
const { upsertProviderProfile, getMyProfile } = require("../controllers/profileController");

router.get("/me", auth, getMyProfile);
router.post("/provider", auth, upsertProviderProfile);

module.exports = router;