const router = require("express").Router();
const { auth, requireRole, requireApprovedProvider } = require("../middleware/auth");
const hotelController = require("../controllers/hotelController");
const { uploadHotelPic, uploadRoomPics } = require("../utils/upload");

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================

// 📌 Get all hotels (for tourists browsing)
router.get("/all", hotelController.getAllHotels);

// 📌 Get single hotel by ID (public - anyone can view)
router.get("/public/:id", hotelController.getPublicHotelById);

// ============================================
// ✅ PROTECTED ROUTES - Only for hotel owners
// ============================================
router.use(auth, requireRole("hotelOwner"), requireApprovedProvider);

// 📌 Get all my hotels (owner's hotels)
router.get("/my", hotelController.getMyHotels);

// 📌 Create new hotel (profilePic optional)
router.post("/", uploadHotelPic.single("profilePic"), hotelController.createHotel);

// 📌 Get one hotel by id (owner access only)
router.get("/:id", hotelController.getHotelById);

// 📌 Update hotel by id (profilePic optional)
router.put("/:id", uploadHotelPic.single("profilePic"), hotelController.updateHotel);

// 📌 Delete hotel by id
router.delete("/:id", hotelController.deleteHotel);

// 📌 Room routes
router.post("/:id/rooms", uploadRoomPics.array("roomImages", 3), hotelController.addRoom);
router.delete("/:id/rooms/:roomId", hotelController.deleteRoom);

module.exports = router;