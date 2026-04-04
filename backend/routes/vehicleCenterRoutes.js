// backend/routes/vehicleCenterRoutes.js
const router = require("express").Router();
const { auth, requireRole, requireApprovedProvider } = require("../middleware/auth");
const vehicleCenterController = require("../controllers/vehicleCenterController");
const { uploadVehicleCenterPic, uploadVehiclePics } = require("../utils/upload");

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================
router.get("/all", vehicleCenterController.getAllCentersPublic);
router.get("/public/:id", vehicleCenterController.getCenterPublicById);

// ============================================
// ✅ PDF REPORT ROUTE - For vehicle owners
// ============================================
router.post(
  "/generate-report",
  auth,
  requireRole("vehicleOwner"),
  requireApprovedProvider,
  vehicleCenterController.generateOwnerReportPDF
);

// ============================================
// ✅ STATS ROUTE - For vehicle owners
// ============================================
router.get(
  "/stats",
  auth,
  requireRole("vehicleOwner"),
  requireApprovedProvider,
  vehicleCenterController.getOwnerStats
);

// ============================================
// ✅ PROTECTED ROUTES - For vehicle owners
// ============================================
router.use(auth, requireRole("vehicleOwner"), requireApprovedProvider);

router.get("/my", vehicleCenterController.getMyCenters);
router.post("/", uploadVehicleCenterPic.single("profilePic"), vehicleCenterController.createCenter);
router.get("/:id", vehicleCenterController.getCenterById);
router.put("/:id", uploadVehicleCenterPic.single("profilePic"), vehicleCenterController.updateCenter);
router.delete("/:id", vehicleCenterController.deleteCenter);

router.post("/:id/vehicles", uploadVehiclePics.array("vehicleImages", 3), vehicleCenterController.addVehicle);
router.put("/:id/vehicles/:vehicleId", uploadVehiclePics.array("vehicleImages", 3), vehicleCenterController.updateVehicle);
router.delete("/:id/vehicles/:vehicleId", vehicleCenterController.deleteVehicle);

router.get(
  "/earnings-data",
  auth,
  requireRole("vehicleOwner"),
  requireApprovedProvider,
  vehicleCenterController.getOwnerEarningsData
);

module.exports = router;