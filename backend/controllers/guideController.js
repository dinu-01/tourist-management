// backend/controllers/guideController.js
const Guide = require("../models/Guide");
const PDFDocument = require("pdfkit");

function makeGuideCode() {
  return "GD-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

async function generateUniqueGuideCode() {
  let code = makeGuideCode();
  while (await Guide.exists({ guideCode: code })) code = makeGuideCode();
  return code;
}

// ============================================
// ✅ PUBLIC ROUTES - No authentication required
// ============================================

// GET /api/guides/all - Get all guides for tourists
const getAllGuides = async (req, res, next) => {
  try {
    console.log("🔍 Fetching all guides for tourists...");
    const guides = await Guide.find({})
      .select('-guideId')
      .sort({ createdAt: -1 });
    
    console.log(`✅ Found ${guides.length} guides`);
    res.json(guides);
  } catch (e) {
    console.error("❌ Error in getAllGuides:", e);
    next(e);
  }
};

// GET /api/guides/public/:id - Get single guide for tourists
const getPublicGuideById = async (req, res, next) => {
  try {
    console.log(`🔍 Fetching public guide details for ID: ${req.params.id}`);
    
    const guide = await Guide.findById(req.params.id).select('-guideId');
    
    if (!guide) {
      console.log(`❌ Guide not found with ID: ${req.params.id}`);
      return res.status(404).json({ message: "Guide not found" });
    }
    
    console.log(`✅ Guide found: ${guide.displayName}`);
    res.json(guide);
  } catch (e) {
    console.error("❌ Error in getPublicGuideById:", e);
    next(e);
  }
};

// ============================================
// ✅ PROTECTED ROUTES - For guide owners
// ============================================

// GET /api/guides/my
const getMyGuides = async (req, res, next) => {
  try {
    const guides = await Guide.find({ guideId: req.user.id }).sort({ createdAt: -1 });
    res.json(guides);
  } catch (e) {
    next(e);
  }
};

// GET /api/guides/:id
const getGuideById = async (req, res, next) => {
  try {
    const g = await Guide.findOne({ _id: req.params.id, guideId: req.user.id });
    if (!g) return res.status(404).json({ message: "Guide profile not found" });
    res.json(g);
  } catch (e) {
    next(e);
  }
};

// POST /api/guides
const createGuide = async (req, res, next) => {
  try {
    // Check if guide already has a profile
    const existingGuide = await Guide.findOne({ guideId: req.user.id });
    if (existingGuide) {
      return res.status(400).json({ 
        message: "You already have a guide profile. Only one profile is allowed." 
      });
    }
    
    const experienceYears = Number(req.body.experienceYears);
    if (!Number.isFinite(experienceYears)) {
      return res.status(400).json({ message: "experienceYears must be a number" });
    }

    let languages = [];
    try {
      if (req.body.languages) languages = JSON.parse(req.body.languages);
    } catch {
      languages = (req.body.languages || "").split(",").map(x => x.trim()).filter(Boolean);
    }

    const profilePicUrl = req.file ? `/uploads/guides/${req.file.filename}` : "";
    const guideCode = await generateUniqueGuideCode();

    const guide = await Guide.create({
      guideId: req.user.id,
      guideCode,
      displayName: req.body.displayName,
      city: req.body.city,
      experienceYears,
      shortDescription: req.body.shortDescription,
      languages,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
    });

    res.status(201).json(guide);
  } catch (e) {
    next(e);
  }
};

// PUT /api/guides/:id
const updateGuide = async (req, res, next) => {
  try {
    const experienceYears = Number(req.body.experienceYears);
    if (!Number.isFinite(experienceYears)) {
      return res.status(400).json({ message: "experienceYears must be a number" });
    }

    let languages = [];
    try {
      if (req.body.languages) languages = JSON.parse(req.body.languages);
    } catch {
      languages = (req.body.languages || "").split(",").map(x => x.trim()).filter(Boolean);
    }

    const profilePicUrl = req.file
      ? `/uploads/guides/${req.file.filename}`
      : (req.body.profilePicUrl || "");

    const payload = {
      displayName: req.body.displayName,
      city: req.body.city,
      experienceYears,
      shortDescription: req.body.shortDescription,
      languages,
      contactNumber: req.body.contactNumber,
      emailAddress: req.body.emailAddress,
      profilePicUrl,
    };

    const guide = await Guide.findOneAndUpdate(
      { _id: req.params.id, guideId: req.user.id },
      payload,
      { new: true, runValidators: true }
    );

    if (!guide) return res.status(404).json({ message: "Guide profile not found" });
    res.json(guide);
  } catch (e) {
    next(e);
  }
};

// DELETE /api/guides/:id
const deleteGuide = async (req, res, next) => {
  try {
    const r = await Guide.findOneAndDelete({ _id: req.params.id, guideId: req.user.id });
    if (!r) return res.status(404).json({ message: "Guide profile not found" });
    res.json({ message: "Guide profile deleted" });
  } catch (e) {
    next(e);
  }
};

// ============================================
// ✅ PDF REPORT GENERATION
// ============================================

// Generate Guide Earnings Report PDF
const generateGuideReportPDF = async (req, res) => {
  try {
    const { reportData } = req.body;
    
    if (!reportData) {
      return res.status(400).json({ message: "No report data provided" });
    }
    
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=guide_earnings_report_${new Date().toISOString().split('T')[0]}.pdf`);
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
       .text('Guide Earnings Report', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#666666')
       .text(`Generated on: ${reportData.currentDate || new Date().toLocaleDateString()}`, { align: 'center' })
       .moveDown(1);
    
    // Earnings Summary Section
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
    
    // Today's Earnings
    doc.text('Today\'s Earnings:', startX, currentY);
    doc.text(`Rs. ${(reportData.todayEarnings || 0).toLocaleString()}`, startX + 150, currentY);
    currentY += 20;
    
    // Weekly Earnings
    doc.text('Weekly Earnings:', startX, currentY);
    doc.text(`Rs. ${(reportData.weeklyEarnings || 0).toLocaleString()}`, startX + 150, currentY);
    currentY += 20;
    
    // Monthly Earnings
    doc.text('Monthly Earnings:', startX, currentY);
    doc.text(`Rs. ${(reportData.monthlyEarnings || 0).toLocaleString()}`, startX + 150, currentY);
    currentY += 25;
    
    // Performance Statistics Section
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Performance Statistics', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000');
    
    // Total Bookings
    doc.text('Total Bookings:', startX, currentY);
    doc.text(`${reportData.totalBookings || 0}`, startX + 150, currentY);
    currentY += 20;
    
    // Completed Tours
    doc.text('Completed Tours:', startX, currentY);
    doc.text(`${reportData.completedToursCount || 0}`, startX + 150, currentY);
    currentY += 20;
    
    // Total Earnings
    doc.text('Total Earnings:', startX, currentY);
    doc.text(`Rs. ${(reportData.totalEarnings || 0).toLocaleString()}`, startX + 150, currentY);
    currentY += 25;
    
    // Most Booked Destination Section
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Most Booked Destination', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000');
    
    if (reportData.mostBookedPackage && reportData.mostBookedPackage.name) {
      doc.text(`Destination: ${reportData.mostBookedPackage.name}`, startX, currentY);
      doc.text(`Bookings: ${reportData.mostBookedPackage.count}`, startX + 200, currentY);
      currentY += 20;
      
      // Add revenue if available
      if (reportData.mostBookedPackage.revenue) {
        doc.text(`Revenue: Rs. ${reportData.mostBookedPackage.revenue.toLocaleString()}`, startX, currentY);
      }
    } else {
      doc.text('No bookings yet', startX, currentY);
    }
    
    // Footer
    doc.fontSize(8)
       .font('Helvetica')
       .fillColor('#666666')
       .text('This report is automatically generated by Booking.Sudern', { align: 'center', marginTop: 50 })
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    
    doc.end();
    
  } catch (error) {
    console.error("Error generating guide report PDF:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// ============================================
// ✅ EXPORT ALL FUNCTIONS
// ============================================
module.exports = {
  getAllGuides,
  getPublicGuideById,
  getMyGuides,
  getGuideById,
  createGuide,
  updateGuide,
  deleteGuide,
  generateGuideReportPDF,
};