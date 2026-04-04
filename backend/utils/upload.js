const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ✅ create folder if not exist
function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

/* =========================
   ✅ FOLDERS
   ========================= */
const hotelDir = path.join(__dirname, "..", "uploads", "hotels");
const roomDir = path.join(__dirname, "..", "uploads", "rooms");
const vehicleCenterDir = path.join(__dirname, "..", "uploads", "vehicle-centers");
const vehicleDir = path.join(__dirname, "..", "uploads", "vehicles");
const guideDir = path.join(__dirname, "..", "uploads", "guides");
const touristDir = path.join(__dirname, "..", "uploads", "tourists"); // ✅ ADD THIS

// ✅ ensure all upload folders exist
ensureDir(hotelDir);
ensureDir(roomDir);
ensureDir(vehicleCenterDir);
ensureDir(vehicleDir);
ensureDir(guideDir);
ensureDir(touristDir); // ✅ ADD THIS

/* =========================
   ✅ FILE FILTER (images only)
   ========================= */
function imageOnly(req, file, cb) {
  const okTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
  if (okTypes.includes(file.mimetype)) return cb(null, true);
  return cb(new Error("Only image files are allowed"), false);
}

/* =========================
   ✅ STORAGE SETTINGS
   ========================= */

// ✅ Hotel profile pic
const hotelStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, hotelDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `hotel_${req.user?.id || "x"}_${Date.now()}${ext}`);
  },
});

// ✅ Room images
const roomStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, roomDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `room_${req.user?.id || "x"}_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

// ✅ Vehicle Center profile pic
const vehicleCenterStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, vehicleCenterDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `vcenter_${req.user?.id || "x"}_${Date.now()}${ext}`);
  },
});

// ✅ Vehicle images
const vehicleStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, vehicleDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `vehicle_${req.user?.id || "x"}_${Date.now()}_${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

// ✅ Guide profile pic
const guideStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, guideDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `guide_${req.user?.id || "x"}_${Date.now()}${ext}`);
  },
});

// ✅ Tourist profile pic
const touristStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, touristDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `tourist_${req.user?.id || "x"}_${Date.now()}${ext}`);
  },
});

/* =========================
   ✅ UPLOAD MIDDLEWARES
   ========================= */
const uploadHotelPic = multer({
  storage: hotelStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadRoomPics = multer({
  storage: roomStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadVehicleCenterPic = multer({
  storage: vehicleCenterStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadVehiclePics = multer({
  storage: vehicleStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadGuidePic = multer({
  storage: guideStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadTouristPic = multer({
  storage: touristStorage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
});

/* =========================
   ✅ EXPORTS - ඔක්කොම එකම export එකකින්
   ========================= */
module.exports = {
  uploadHotelPic,
  uploadRoomPics,
  uploadVehicleCenterPic,
  uploadVehiclePics,
  uploadGuidePic,
  uploadTouristPic, // ✅ මෙතනට එකතු කරන්න
};