// backend/routes/touristRoutes.js
const router = require("express").Router();
const { auth } = require("../middleware/auth");
const touristController = require("../controllers/touristController");
const { uploadTouristPic } = require("../utils/upload");

console.log("✅ Tourist routes loaded");

// ✅ PUBLIC TEST ROUTE 
router.get("/test", (req, res) => {
  console.log("🔵 Test route hit!");
  res.json({ 
    success: true, 
    message: "Tourist routes are working! 🎉",
    timestamp: new Date().toISOString()
  });
});

// ✅ PUBLIC ROUTE to check if profile exists (without auth)
router.get("/check", async (req, res) => {
  try {
    res.json({ 
      message: "Profile check endpoint", 
      note: "Send auth token to /profile to get actual profile" 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Debug middleware 
router.use((req, res, next) => {
  console.log(`🔵 TOURIST ROUTE HIT: ${req.method} ${req.url}`);
  console.log(`🔵 Headers:`, req.headers.authorization ? "Has token" : "No token");
  next();
});

// All routes after this require authentication
router.use(auth);

// Profile CRUD (all these need auth)
router.post("/profile", uploadTouristPic.single("profilePicture"), touristController.createProfile);
router.get("/profile", touristController.getProfile);
router.put("/profile", uploadTouristPic.single("profilePicture"), touristController.updateProfile);
router.delete("/profile", touristController.deleteProfile);

// Change password (needs auth)
router.put("/change-password", touristController.changePassword);

module.exports = router;