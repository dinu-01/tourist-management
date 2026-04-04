// backend/controllers/vehicleCenterController.js
const VehicleCenter = require("../models/VehicleCenter");
const VehicleBooking = require("../models/VehicleBooking");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

function makeCenterCode() {
  return "VC-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

async function generateUniqueCenterCode() {
  let code = makeCenterCode();
  while (await VehicleCenter.exists({ centerCode: code })) code = makeCenterCode();
  return code;
}

// ============================================
// ✅ GENERATE OWNER EARNINGS REPORT PDF
// ============================================
exports.generateOwnerReportPDF = async (req, res) => {
  try {
    const { reportData } = req.body;
    
    if (!reportData) {
      return res.status(400).json({ message: "No report data provided" });
    }
    
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=owner_earnings_report_${new Date().toISOString().split('T')[0]}.pdf`);
    doc.pipe(res);
    
    // Header
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Booking.Sudern', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(16)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Owner Earnings Report', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666666')
       .text(`Generated on: ${reportData.currentDate || new Date().toLocaleDateString()}`, { align: 'center' })
       .moveDown(1);
    
    // Summary Section
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Earnings Summary', { underline: true })
       .moveDown(0.5);
    
    const startX = 50;
    let currentY = doc.y;
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000');
    
    // Today's Income
    doc.text('Today\'s Income:', startX, currentY);
    doc.text(`Rs. ${(reportData.todayIncome || 0).toLocaleString()}`, startX + 150, currentY);
    doc.text(`(${reportData.todayBookingsCount || 0} bookings)`, startX + 280, currentY);
    currentY += 20;
    
    // This Week's Income
    doc.text('This Week\'s Income:', startX, currentY);
    doc.text(`Rs. ${(reportData.weekIncome || 0).toLocaleString()}`, startX + 150, currentY);
    doc.text(`(${reportData.weekBookingsCount || 0} bookings)`, startX + 280, currentY);
    currentY += 20;
    
    // This Month's Income
    doc.text('This Month\'s Income:', startX, currentY);
    doc.text(`Rs. ${(reportData.monthIncome || 0).toLocaleString()}`, startX + 150, currentY);
    doc.text(`(${reportData.monthBookingsCount || 0} bookings)`, startX + 280, currentY);
    currentY += 25;
    
    // Stats Section
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Performance Statistics', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000');
    
    doc.text('Total Completed Bookings:', startX, currentY);
    doc.text(`${reportData.totalCompletedBookings || 0}`, startX + 200, currentY);
    currentY += 20;
    
    doc.text('Total Centers:', startX, currentY);
    doc.text(`${reportData.centersCount || 0}`, startX + 200, currentY);
    currentY += 20;
    
    doc.text('Total Vehicles:', startX, currentY);
    doc.text(`${reportData.totalVehicles || 0}`, startX + 200, currentY);
    currentY += 25;
    
    // Most Booked Vehicle
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Most Booked Vehicle', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000');
    
    if (reportData.mostBookedVehicle) {
      doc.text(`Vehicle: ${reportData.mostBookedVehicle.name}`, startX, currentY);
      doc.text(`Bookings: ${reportData.mostBookedVehicle.count}`, startX + 200, currentY);
    } else {
      doc.text('No bookings yet', startX, currentY);
    }
    currentY += 25;
    
    // Bookings by Center
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Performance by Center', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(9)
       .font('Helvetica')
       .fillColor('#000000');
    
    const centersList = Object.entries(reportData.bookingsByCenter || {});
    if (centersList.length > 0) {
      centersList.forEach(([centerName, data]) => {
        doc.text(`${centerName}:`, startX, currentY);
        doc.text(`${data.count} bookings`, startX + 180, currentY);
        doc.text(`Rs. ${(data.revenue || 0).toLocaleString()}`, startX + 280, currentY);
        currentY += 18;
      });
    } else {
      doc.text('No center data available', startX, currentY);
    }
    currentY += 15;
    
    // Footer
    doc.fontSize(8)
       .font('Helvetica')
       .fillColor('#666666')
       .text('This report is automatically generated by Booking.Sudern', { align: 'center', marginTop: 50 })
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    
    doc.end();
    
  } catch (error) {
    console.error("Error generating owner report PDF:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================

// GET /api/vehicle-centers/all
exports.getAllCentersPublic = async (req, res, next) => {
  try {
    console.log("🔍 Fetching all vehicle centers...");
    const centers = await VehicleCenter.find({})
      .select("-ownerId")
      .sort({ createdAt: -1 });
    console.log(`✅ Found ${centers.length} centers`);
    res.json(centers);
  } catch (e) { 
    console.error("❌ Error:", e);
    next(e); 
  }
};

// GET /api/vehicle-centers/public/:id
exports.getCenterPublicById = async (req, res, next) => {
  try {
    console.log(`🔍 Fetching center details for ID: ${req.params.id}`);
    const center = await VehicleCenter.findById(req.params.id).select("-ownerId");
    if (!center) return res.status(404).json({ message: "Center not found" });
    console.log(`✅ Center found: ${center.centerName}`);
    res.json(center);
  } catch (e) { 
    console.error("❌ Error:", e);
    next(e); 
  }
};

// ============================================
// ✅ PROTECTED ROUTES - For vehicle owners
// ============================================

exports.getMyCenters = async (req, res, next) => {
  try {
    const centers = await VehicleCenter.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(centers);
  } catch (e) {
    next(e);
  }
};

exports.getCenterById = async (req, res, next) => {
  try {
    const c = await VehicleCenter.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!c) return res.status(404).json({ message: "Center not found" });
    res.json(c);
  } catch (e) {
    next(e);
  }
};

// ✅ UPDATED: Create center WITHOUT latitude/longitude validation
exports.createCenter = async (req, res, next) => {
  try {
    // ❌ REMOVED latitude/longitude validation
    
    let nearbyPlaces = [];
    try { 
      if (req.body.nearbyPlaces) nearbyPlaces = JSON.parse(req.body.nearbyPlaces); 
    } catch { 
      nearbyPlaces = []; 
    }

    const profilePicUrl = req.file ? `/uploads/vehicle-centers/${req.file.filename}` : "";
    const centerCode = await generateUniqueCenterCode();

    const center = await VehicleCenter.create({
      ownerId: req.user.id,
      centerCode,
      centerName: req.body.centerName,
      centerType: req.body.centerType,
      shortDescription: req.body.shortDescription,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
      location: {
        country: req.body.country || "Sri Lanka",
        city: req.body.city,
        fullAddress: req.body.fullAddress,
        // ❌ REMOVED latitude and longitude
        nearbyPlaces,
      },
      vehicles: [],
    });

    res.status(201).json(center);
  } catch (e) {
    console.error("❌ Error creating center:", e);
    next(e);
  }
};

// ✅ UPDATED: Update center WITHOUT latitude/longitude validation
exports.updateCenter = async (req, res, next) => {
  try {
    // ❌ REMOVED latitude/longitude validation
    
    let nearbyPlaces = [];
    try { 
      if (req.body.nearbyPlaces) nearbyPlaces = JSON.parse(req.body.nearbyPlaces); 
    } catch { 
      nearbyPlaces = []; 
    }

    const profilePicUrl = req.file
      ? `/uploads/vehicle-centers/${req.file.filename}`
      : req.body.profilePicUrl || "";

    const payload = {
      centerName: req.body.centerName,
      centerType: req.body.centerType,
      shortDescription: req.body.shortDescription,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
      location: {
        country: req.body.country || "Sri Lanka",
        city: req.body.city,
        fullAddress: req.body.fullAddress,
        // ❌ REMOVED latitude and longitude
        nearbyPlaces,
      },
    };

    const center = await VehicleCenter.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.user.id },
      payload,
      { returnDocument: "after", runValidators: true }
    );

    if (!center) return res.status(404).json({ message: "Center not found" });
    res.json(center);
  } catch (e) {
    console.error("❌ Error updating center:", e);
    next(e);
  }
};

// ✅ UPDATED: Delete center with all associated bookings
exports.deleteCenter = async (req, res, next) => {
  try {
    // First find the center to verify ownership
    const center = await VehicleCenter.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!center) {
      return res.status(404).json({ message: "Center not found" });
    }

    // Delete all bookings associated with this center
    const deletedBookings = await VehicleBooking.deleteMany({ centerId: req.params.id });
    
    console.log(`📊 Deleted ${deletedBookings.deletedCount} bookings for center: ${center.centerName}`);

    // Delete the center
    await VehicleCenter.findOneAndDelete({ _id: req.params.id, ownerId: req.user.id });

    res.json({ 
      message: "Center and all associated bookings deleted successfully",
      deletedBookingsCount: deletedBookings.deletedCount,
      centerName: center.centerName
    });
  } catch (e) {
    console.error("❌ Error deleting center:", e);
    next(e);
  }
};

// ============================================
// ✅ VEHICLES CRUD
// ============================================

exports.addVehicle = async (req, res, next) => {
  try {
    const center = await VehicleCenter.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!center) return res.status(404).json({ message: "Center not found" });

    const images = (req.files || []).slice(0, 3).map(f => `/uploads/vehicles/${f.filename}`);

    let features = [];
    try {
      if (req.body.features) features = JSON.parse(req.body.features);
    } catch {
      features = (req.body.features || "").split(",").map(x => x.trim()).filter(Boolean);
    }

    center.vehicles.push({
      vehicleName: req.body.vehicleName,
      vehicleType: req.body.vehicleType,
      transmission: req.body.transmission,
      fuelType: req.body.fuelType,
      pricePerDay: Number(req.body.pricePerDay),
      availableCount: Number(req.body.availableCount),
      features,
      images,
    });

    await center.save();
    res.json(center);
  } catch (e) {
    next(e);
  }
};

exports.updateVehicle = async (req, res, next) => {
  try {
    const center = await VehicleCenter.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!center) return res.status(404).json({ message: "Center not found" });

    const v = center.vehicles.id(req.params.vehicleId);
    if (!v) return res.status(404).json({ message: "Vehicle not found" });

    let features = [];
    try {
      if (req.body.features) features = JSON.parse(req.body.features);
    } catch {
      features = (req.body.features || "").split(",").map(x => x.trim()).filter(Boolean);
    }

    const newImages = (req.files || []).slice(0, 3).map(f => `/uploads/vehicles/${f.filename}`);
    if (newImages.length > 0) v.images = newImages;

    v.vehicleName = req.body.vehicleName;
    v.vehicleType = req.body.vehicleType;
    v.transmission = req.body.transmission;
    v.fuelType = req.body.fuelType;
    v.pricePerDay = Number(req.body.pricePerDay);
    v.availableCount = Number(req.body.availableCount);
    v.features = features;

    await center.save();
    res.json(center);
  } catch (e) {
    next(e);
  }
};

// ✅ UPDATED: Delete vehicle with associated bookings
exports.deleteVehicle = async (req, res, next) => {
  try {
    const center = await VehicleCenter.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!center) return res.status(404).json({ message: "Center not found" });

    const vehicleToDelete = center.vehicles.id(req.params.vehicleId);
    if (!vehicleToDelete) return res.status(404).json({ message: "Vehicle not found" });

    // Delete all bookings associated with this vehicle
    const deletedBookings = await VehicleBooking.deleteMany({ 
      vehicleId: req.params.vehicleId,
      centerId: req.params.id
    });
    
    console.log(`📊 Deleted ${deletedBookings.deletedCount} bookings for vehicle: ${vehicleToDelete.vehicleName}`);

    // Remove the vehicle from center
    center.vehicles = center.vehicles.filter(v => String(v._id) !== String(req.params.vehicleId));
    await center.save();

    res.json({ 
      message: "Vehicle and associated bookings deleted successfully",
      deletedBookingsCount: deletedBookings.deletedCount,
      center
    });
  } catch (e) {
    console.error("❌ Error deleting vehicle:", e);
    next(e);
  }
};

// Get owner dashboard statistics
exports.getOwnerStats = async (req, res, next) => {
  try {
    const centers = await VehicleCenter.find({ ownerId: req.user.id });
    const centerIds = centers.map(c => c._id);
    
    const bookings = await VehicleBooking.find({ 
      centerId: { $in: centerIds },
      status: { $in: ["confirmed"] }
    });
    
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalBookings = bookings.length;
    const totalCenters = centers.length;
    const totalVehicles = centers.reduce((sum, c) => sum + (c.vehicles?.length || 0), 0);
    
    res.json({
      totalRevenue,
      totalBookings,
      totalCenters,
      totalVehicles,
      recentBookings: bookings.slice(0, 10)
    });
  } catch (e) {
    next(e);
  }
};

exports.getOwnerEarningsData = async (req, res) => {
  try {
    const centers = await VehicleCenter.find({ ownerId: req.user.id });
    const centerIds = centers.map(c => c._id);

    const bookings = await VehicleBooking.find({
      centerId: { $in: centerIds },
      status: { $in: ["confirmed"] }
    }).sort({ createdAt: -1 });

    const now = new Date();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const startOfMonth = new Date();
    startOfMonth.setHours(0, 0, 0, 0);
    startOfMonth.setDate(1);

    let todayIncome = 0;
    let weekIncome = 0;
    let monthIncome = 0;

    let todayBookingsCount = 0;
    let weekBookingsCount = 0;
    let monthBookingsCount = 0;

    const bookingsByCenter = {};
    const vehicleCountMap = {};

    bookings.forEach((b) => {
      const amount = Number(b.totalAmount || 0);
      const bookingDate = new Date(b.createdAt);

      if (bookingDate >= startOfToday) {
        todayIncome += amount;
        todayBookingsCount += 1;
      }

      if (bookingDate >= startOfWeek) {
        weekIncome += amount;
        weekBookingsCount += 1;
      }

      if (bookingDate >= startOfMonth) {
        monthIncome += amount;
        monthBookingsCount += 1;
      }

      const centerName = b.centerName || "Unknown Center";
      if (!bookingsByCenter[centerName]) {
        bookingsByCenter[centerName] = {
          count: 0,
          revenue: 0
        };
      }
      bookingsByCenter[centerName].count += 1;
      bookingsByCenter[centerName].revenue += amount;

      const vehicleName = b.vehicleName || "Unknown Vehicle";
      if (!vehicleCountMap[vehicleName]) {
        vehicleCountMap[vehicleName] = 0;
      }
      vehicleCountMap[vehicleName] += 1;
    });

    let mostBookedVehicle = null;
    let maxCount = 0;

    Object.keys(vehicleCountMap).forEach((vehicleName) => {
      if (vehicleCountMap[vehicleName] > maxCount) {
        maxCount = vehicleCountMap[vehicleName];
        mostBookedVehicle = {
          name: vehicleName,
          count: vehicleCountMap[vehicleName]
        };
      }
    });

    const totalVehicles = centers.reduce((sum, c) => sum + (c.vehicles?.length || 0), 0);

    return res.json({
      currentDate: now.toLocaleDateString(),
      todayIncome,
      weekIncome,
      monthIncome,
      todayBookingsCount,
      weekBookingsCount,
      monthBookingsCount,
      totalCompletedBookings: bookings.length,
      centersCount: centers.length,
      totalVehicles,
      bookingsByCenter,
      mostBookedVehicle
    });
  } catch (error) {
    console.error("❌ Error fetching earnings data:", error);
    return res.status(500).json({
      message: "Error fetching earnings data",
      error: error.message
    });
  }
};