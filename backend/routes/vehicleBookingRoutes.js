// backend/routes/vehicleBookingRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const vehicleBookingController = require("../controllers/vehicleBookingController");

// ============================================
// ✅ PUBLIC ROUTES
// ============================================
router.get("/availability", vehicleBookingController.checkAvailability);

// ============================================
// ✅ PDF DOWNLOAD ROUTE (Must be before :id routes)
// ============================================
router.get(
  "/download-pdf/:id",
  auth,
  vehicleBookingController.downloadBookingPDF
);

// ============================================
// ✅ TOURIST ROUTES
// ============================================
router.post("/", auth, requireRole("tourist"), vehicleBookingController.createBooking);
router.get("/my-bookings", auth, requireRole("tourist"), vehicleBookingController.getMyBookings);
router.get("/:id", auth, requireRole("tourist"), vehicleBookingController.getBookingById);
router.put("/:id", auth, requireRole("tourist"), vehicleBookingController.updateBooking);
router.put("/:id/cancel", auth, requireRole("tourist"), vehicleBookingController.cancelBooking);
router.delete("/:id", auth, requireRole("tourist"), vehicleBookingController.deleteBooking);

// ============================================
// ✅ VEHICLE OWNER ROUTES
// ============================================
router.get("/owner/all", auth, requireRole("vehicleOwner"), vehicleBookingController.getOwnerBookings);
router.get("/owner/center/:centerId", auth, requireRole("vehicleOwner"), vehicleBookingController.getCenterBookings);
router.put("/owner/:id/confirm", auth, requireRole("vehicleOwner"), vehicleBookingController.confirmBooking);
router.put("/owner/:id/reject", auth, requireRole("vehicleOwner"), vehicleBookingController.rejectBooking);
router.put("/owner/:id/cancel", auth, requireRole("vehicleOwner"), vehicleBookingController.cancelBookingOwner);
router.delete("/owner/:id", auth, requireRole("vehicleOwner"), vehicleBookingController.deleteBookingOwner);

module.exports = router;