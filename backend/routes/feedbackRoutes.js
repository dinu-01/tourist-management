// backend/routes/feedbackRoutes.js
const router = require("express").Router();
const { auth, requireRole } = require("../middleware/auth");
const feedbackController = require("../controllers/feedbackController");

// ============================================
// PUBLIC ROUTES (No auth required)
// ============================================
router.get("/public/:providerType/:providerId", feedbackController.getPublicFeedback);

// ============================================
// TOURIST ROUTES
// ============================================
router.post("/", auth, requireRole("tourist"), feedbackController.createFeedback);
router.get("/my-feedback", auth, requireRole("tourist"), feedbackController.getMyFeedback);
router.put("/:id", auth, requireRole("tourist"), feedbackController.updateFeedback);
router.delete("/:id", auth, requireRole("tourist"), feedbackController.deleteMyFeedback);

// ============================================
// PROVIDER ROUTES (View their feedback)
// ============================================
router.get("/provider/:providerType/:providerId", auth, feedbackController.getProviderFeedback);

// ============================================
// ADMIN ROUTES
// ============================================

// 📊 Statistics & Overview
router.get("/admin/stats", auth, requireRole("admin"), feedbackController.getFeedbackStats);
router.get("/admin/all", auth, requireRole("admin"), feedbackController.getAllFeedback);

// 📝 Single Feedback Management
router.get("/admin/:id", auth, requireRole("admin"), feedbackController.getFeedbackById);
router.put("/admin/:id/verify", auth, requireRole("admin"), feedbackController.verifyFeedback);
router.put("/admin/:id/toggle-visibility", auth, requireRole("admin"), feedbackController.toggleFeedbackVisibility);
router.delete("/admin/:id", auth, requireRole("admin"), feedbackController.deleteFeedback);

// 📝 Edit History Management (NEW)
router.get("/admin/:id/edit-history", auth, requireRole("admin"), feedbackController.getFeedbackEditHistory);
router.post("/admin/:id/revert", auth, requireRole("admin"), feedbackController.revertFeedback);

// 📝 Bulk Operations
router.post("/admin/bulk-delete", auth, requireRole("admin"), feedbackController.bulkDeleteFeedback);
router.post("/admin/bulk-verify", auth, requireRole("admin"), feedbackController.bulkVerifyFeedback);
router.post("/admin/bulk-hide", auth, requireRole("admin"), feedbackController.bulkHideFeedback);

// 📝 Reports & Analytics (NEW)
router.get("/admin/reports/daily", auth, requireRole("admin"), feedbackController.getDailyFeedbackReport);
router.get("/admin/reports/monthly", auth, requireRole("admin"), feedbackController.getMonthlyFeedbackReport);
router.get("/admin/reports/provider/:providerId", auth, requireRole("admin"), feedbackController.getProviderFeedbackReport);

module.exports = router;