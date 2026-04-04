// backend/routes/bookingRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const bookingController = require("../controllers/bookingController");

// ============================================
// ✅ PUBLIC ROUTES
// ============================================
router.get("/availability", bookingController.checkAvailability);

// ============================================
// ✅ TOURIST ROUTES
// ============================================
router.post("/", auth, requireRole("tourist"), bookingController.createBooking);
router.get("/my-bookings", auth, requireRole("tourist"), bookingController.getMyBookings);
router.get("/:id", auth, requireRole("tourist"), bookingController.getBookingById);
router.put("/:id/cancel", auth, requireRole("tourist"), bookingController.cancelBooking);
router.put("/:id", auth, requireRole("tourist"), bookingController.updateBooking);
router.delete("/:id", auth, requireRole("tourist"), bookingController.deleteBookingTourist);

// ✅ PDF DOWNLOAD ROUTE
router.get("/download-pdf/:id", auth, requireRole("tourist"), bookingController.downloadBookingPDF);

// ============================================
// ✅ HOTEL OWNER ROUTES
// ============================================
router.get("/hotel/:hotelId", auth, requireRole("hotelOwner"), bookingController.getHotelBookings);
router.put("/:id/confirm", auth, requireRole("hotelOwner"), bookingController.confirmBooking);
router.put("/:id/reject", auth, requireRole("hotelOwner"), bookingController.rejectBooking);
router.put("/:id/complete", auth, requireRole("hotelOwner"), bookingController.completeBooking);
router.delete("/:id/owner", auth, requireRole("hotelOwner"), bookingController.deleteBookingHotelOwner);

module.exports = router;