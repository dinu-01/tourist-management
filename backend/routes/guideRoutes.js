// backend/routes/guideRoutes.js
const router = require("express").Router();
const { auth, requireRole, requireApprovedProvider } = require("../middleware/auth");
const guideController = require("../controllers/guideController");
const { uploadGuidePic } = require("../utils/upload");

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================
router.get("/all", guideController.getAllGuides);
router.get("/public/:id", guideController.getPublicGuideById);

// ============================================
// ✅ PROTECTED ROUTES - For guide owners
// ============================================
// Apply auth middleware to all routes below
router.use(auth, requireRole("guide"), requireApprovedProvider);

// ✅ CRUD Routes
router.get("/my", guideController.getMyGuides);
router.get("/:id", guideController.getGuideById);
router.post("/", uploadGuidePic.single("profilePic"), guideController.createGuide);
router.put("/:id", uploadGuidePic.single("profilePic"), guideController.updateGuide);
router.delete("/:id", guideController.deleteGuide);

// ✅ Generate Earnings Report PDF
router.post("/generate-report", guideController.generateGuideReportPDF);

module.exports = router;