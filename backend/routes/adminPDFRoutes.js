// backend/routes/adminPDFRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const adminPDFController = require("../controllers/adminPDFController");

// All routes require admin authentication
router.use(auth, requireRole("admin"));

// PDF download routes
router.get("/download-all-bookings", adminPDFController.downloadAllBookingsPDF);
router.get("/download-all-users", adminPDFController.downloadAllUsersPDF); // ✅ New route
router.get("/download-user/:id", adminPDFController.downloadUserDetailsPDF);

module.exports = router;