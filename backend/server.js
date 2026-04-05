require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

const PORT = process.env.PORT || 5000;
console.log(`🚀 Starting server on port ${PORT}...`);

// Test route
app.get("/", (req, res) => {
  console.log("🔵 Root route hit");
  res.send("API running...");
});

// ✅ routes - පිළිවෙලට register කරන්න
console.log("📝 Registering routes...");

try {
  app.use("/api/auth", require("./routes/authRoutes"));
  console.log("✅ /api/auth registered");
} catch (err) {
  console.error("❌ /api/auth failed:", err.message);
}

try {
  app.use("/api/admin", require("./routes/adminRoutes"));
  console.log("✅ /api/admin registered");
} catch (err) {
  console.error("❌ /api/admin failed:", err.message);
}

try {
  app.use("/api/profile", require("./routes/profileRoutes"));
  console.log("✅ /api/profile registered");
} catch (err) {
  console.error("❌ /api/profile failed:", err.message);
}

try {
  app.use("/api/hotels", require("./routes/hotelRoutes"));
  console.log("✅ /api/hotels registered");
} catch (err) {
  console.error("❌ /api/hotels failed:", err.message);
}

try {
  app.use("/api/vehicle-centers", require("./routes/vehicleCenterRoutes"));
  console.log("✅ /api/vehicle-centers registered");
} catch (err) {
  console.error("❌ /api/vehicle-centers failed:", err.message);
}

try {
  app.use("/api/guides", require("./routes/guideRoutes"));
  console.log("✅ /api/guides registered");
} catch (err) {
  console.error("❌ /api/guides failed:", err.message);
}

// ✅ TOURIST ROUTES
try {
  const touristRoutes = require("./routes/touristRoutes");
  app.use("/api/tourist", touristRoutes);
  console.log("✅ /api/tourist registered");
} catch (err) {
  console.error("❌ /api/tourist failed:", err.message);
}

// ✅ BOOKING ROUTES
try {
  const bookingRoutes = require("./routes/bookingRoutes");
  app.use("/api/bookings", bookingRoutes);
  console.log("✅ /api/bookings registered");
} catch (err) {
  console.error("❌ /api/bookings failed:", err.message);
}

// ✅ GUIDE BOOKING ROUTES
try {
  const guideBookingRoutes = require("./routes/guideBookingRoutes");
  app.use("/api/guide-bookings", guideBookingRoutes);
  console.log("✅ /api/guide-bookings registered");
} catch (err) {
  console.error("❌ /api/guide-bookings failed:", err.message);
}

// ✅ VEHICLE BOOKING ROUTES
try {
  const vehicleBookingRoutes = require("./routes/vehicleBookingRoutes");
  app.use("/api/vehicle-bookings", vehicleBookingRoutes);
  console.log("✅ /api/vehicle-bookings registered");
} catch (err) {
  console.error("❌ /api/vehicle-bookings failed:", err.message);
}

// ✅ FEEDBACK ROUTES - MOVED HERE (BEFORE 404 HANDLER)
try {
  const feedbackRoutes = require("./routes/feedbackRoutes");
  app.use("/api/feedback", feedbackRoutes);
  console.log("✅ /api/feedback registered");
} catch (err) {
  console.error("❌ /api/feedback failed:", err.message);
}

// ✅ static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ 404 handler - MUST BE AFTER ALL ROUTES
app.use((req, res) => {
  console.log(`❌ 404 - Route not found: ${req.method} ${req.url}`);
  res.status(404).json({ message: `Route ${req.url} not found` });
});

// ✅ error handler
app.use((err, req, res, next) => {
  console.log("🔥 ERROR:", err.message);
  console.log(err.stack);
  res.status(500).json({ message: err.message || "Server error" });
});


app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Test endpoints:`);
  console.log(`   - http://localhost:${PORT}/`);
  console.log(`   - http://localhost:${PORT}/api/tourist/test`);
  console.log(`   - http://localhost:${PORT}/api/bookings/availability`);
  console.log(`   - http://localhost:${PORT}/api/guide-bookings/availability`);
  console.log(`   - http://localhost:${PORT}/api/feedback/my-feedback`);
});