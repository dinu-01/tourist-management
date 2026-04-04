// backend/routes/adminRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const {
  getProviders,
  getAllUsers,
  getUserById,
  approveProvider,
  rejectProvider,
  deleteUser,
  deleteMultipleUsers,
  getUserStats,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
  getAllGuides,
  getGuideById,
  updateGuide,
  deleteGuide,
  getAllVehicleCenters,
  getVehicleCenterById,
  updateVehicleCenter,
  deleteVehicleCenter,
  getAllTourists,      // ✅ Add this
  getTouristById,      // ✅ Add this
} = require("../controllers/adminController");

// Import PDF routes
const adminPDFRoutes = require("./adminPDFRoutes");

// Apply admin authentication to all routes in this router
router.use(auth, requireRole("admin"));

// PDF routes - mount at /pdf
router.use("/pdf", adminPDFRoutes);

// ✅ Stats route
router.get("/stats", getUserStats);

// ✅ Provider management routes (Approvals)
router.get("/providers", getProviders);
router.put("/approve/:id", approveProvider);
router.put("/reject/:id", rejectProvider);

// ✅ User management routes
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.delete("/users/:id", deleteUser);
router.post("/users/bulk-delete", deleteMultipleUsers);

// ✅ Tourist management routes (NEW)
router.get("/tourists", getAllTourists);
router.get("/tourists/:id", getTouristById);

// ✅ Hotel management routes
router.get("/hotels", getAllHotels);
router.get("/hotels/:id", getHotelById);
router.put("/hotels/:id", updateHotel);
router.delete("/hotels/:id", deleteHotel);

// ✅ Guide management routes
router.get("/guides", getAllGuides);
router.get("/guides/:id", getGuideById);
router.put("/guides/:id", updateGuide);
router.delete("/guides/:id", deleteGuide);

// ✅ Vehicle Center management routes
router.get("/vehicle-centers", getAllVehicleCenters);
router.get("/vehicle-centers/:id", getVehicleCenterById);
router.put("/vehicle-centers/:id", updateVehicleCenter);
router.delete("/vehicle-centers/:id", deleteVehicleCenter);

module.exports = router;