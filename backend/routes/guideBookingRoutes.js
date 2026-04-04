// backend/routes/guideBookingRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const guideBookingController = require("../controllers/guideBookingController");

// ============================================
// ✅ PUBLIC ROUTES
// ============================================
router.get("/availability", guideBookingController.checkAvailability);
router.get("/guide-details/:guideProfileId", guideBookingController.getGuideDetails);

// ============================================
// ✅ PDF DOWNLOAD ROUTES
// ============================================
router.get(
  "/download-all-pdf",
  auth,
  requireRole("tourist"),
  guideBookingController.downloadAllGuideBookingsPDF
);

router.get(
  "/download-pdf/:id",
  auth,
  requireRole("tourist"),
  guideBookingController.downloadGuideBookingPDF
);

// ============================================
// ✅ TOURIST ROUTES
// ============================================
router.post("/", auth, requireRole("tourist"), guideBookingController.createBooking);
router.get("/my-bookings", auth, requireRole("tourist"), guideBookingController.getMyBookings);
router.put("/:id/cancel", auth, requireRole("tourist"), guideBookingController.cancelBooking);
router.put("/:id", auth, requireRole("tourist"), guideBookingController.updateBooking);
router.delete("/:id", auth, requireRole("tourist"), guideBookingController.deleteBooking);
router.get("/:id", auth, requireRole("tourist"), guideBookingController.getBookingById);

// ============================================
// ✅ GUIDE ROUTES
// ============================================
router.get(
  "/guide/my-bookings",
  auth,
  requireRole("guide"),
  guideBookingController.getGuideBookings
);

router.get(
  "/guide/:id",
  auth,
  requireRole("guide"),
  guideBookingController.getGuideBookingById
);

router.put(
  "/guide/:id/confirm",
  auth,
  requireRole("guide"),
  guideBookingController.confirmBooking
);

router.put(
  "/guide/:id/reject",
  auth,
  requireRole("guide"),
  guideBookingController.rejectBooking
);

router.put(
  "/guide/:id/complete",
  auth,
  requireRole("guide"),
  guideBookingController.completeBooking
);

router.delete(
  "/guide/:id",
  auth,
  requireRole("guide"),
  guideBookingController.deleteBookingGuide
);

module.exports = router;