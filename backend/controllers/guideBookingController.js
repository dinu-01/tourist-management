// backend/controllers/guideBookingController.js
const GuideBooking = require("../models/GuideBooking");
const Guide = require("../models/Guide");
const mongoose = require("mongoose");
const User = require("../models/User");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const {
  sendBookingCreatedToAdmin,
  sendBookingCreatedToProvider,
  sendBookingStatusToUser,
} = require("../services/emailService");

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Generate unique booking code
function generateBookingCode() {
  return (
    "GBK-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).substring(2, 6).toUpperCase()
  );
}

// Helper: Normalize date to start of day
function normalizeDate(dateInput) {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Helper: Calculate total days between two dates
function calculateTotalDays(startDate, endDate) {
  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays);
}

// Helper: Get guide profile by user ID
async function getGuideProfileByUserId(userId) {
  return await Guide.findOne({ guideId: userId });
}

// Generate PDF for guide booking
const generateGuideBookingPDF = (booking) => {
  return new Promise((resolve, reject) => {
    try {
      const filename = `guide_booking_${booking.bookingCode}_${Date.now()}.pdf`;
      const filePath = path.join(tempDir, filename);

      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const stream = fs.createWriteStream(filePath);

      doc.pipe(stream);

      // Header
      doc
        .fontSize(20)
        .font("Helvetica-Bold")
        .fillColor("#0D47A1")
        .text("Booking.Sudern", { align: "center" })
        .moveDown(0.5);

      doc
        .fontSize(14)
        .font("Helvetica")
        .fillColor("#000000")
        .text("Guide Booking Confirmation Slip", { align: "center" })
        .moveDown(1);

      // Booking Information
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Booking Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Booking Code: ${booking.bookingCode}`)
        .text(`Booked At: ${new Date(booking.bookedAt).toLocaleString()}`)
        .text(`Status: ${booking.status.toUpperCase()}`)
        .moveDown(0.5);

      // Tourist Information
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Tourist Information", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Name: ${booking.touristName}`)
        .text(`Email: ${booking.touristEmail}`)
        .text(`Phone: ${booking.touristPhone}`)
        .moveDown(0.5);

      // Guide Information
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Guide Information", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Guide Name: ${booking.guideName}`)
        .text(`Languages: ${(booking.languages || []).join(", ")}`)
        .moveDown(0.5);

      // Tour Details
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Tour Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Start Date: ${new Date(booking.startDate).toLocaleDateString()}`)
        .text(`End Date: ${new Date(booking.endDate).toLocaleDateString()}`)
        .text(`Total Days: ${booking.totalDays}`)
        .text(`Number of People: ${booking.numberOfPeople}`)
        .text(`Meeting Point: ${booking.meetingPoint}`)
        .text(`Destination: ${booking.destination}`)
        .moveDown(0.5);

      // Pricing Details
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Pricing Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Price per Day: Rs. ${Number(booking.pricePerDay || 0).toLocaleString()}`)
        .text(`Number of People: ${booking.numberOfPeople}`)
        .text(`Total Days: ${booking.totalDays}`)
        .text(`Total Amount: Rs. ${Number(booking.totalAmount || 0).toLocaleString()}`)
        .moveDown(0.5);

      // Special Requests
      if (booking.specialRequests) {
        doc
          .fontSize(12)
          .font("Helvetica-Bold")
          .text("Special Requests", { underline: true })
          .moveDown(0.5);

        doc
          .fontSize(10)
          .font("Helvetica")
          .text(booking.specialRequests)
          .moveDown(0.5);
      }

      // Footer
      doc
        .fontSize(8)
        .font("Helvetica")
        .fillColor("#666666")
        .text(
          "This is a computer-generated document. No signature is required.",
          { align: "center" }
        )
        .text(`Generated on: ${new Date().toLocaleString()}`, {
          align: "center",
        });

      doc.end();

      stream.on("finish", () => resolve(filePath));
      stream.on("error", reject);
    } catch (error) {
      reject(error);
    }
  });
};

// ============================================
// ✅ PDF DOWNLOAD FUNCTIONS
// ============================================

// Download Single Guide Booking PDF
exports.downloadGuideBookingPDF = async (req, res) => {
  try {
    const booking = await GuideBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.touristId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized to download this booking" });
    }

    const pdfPath = await generateGuideBookingPDF(booking);
    const pdfBuffer = fs.readFileSync(pdfPath);

    fs.unlinkSync(pdfPath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=guide_booking_${booking.bookingCode}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF download error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// Download All Guide Bookings PDF
exports.downloadAllGuideBookingsPDF = async (req, res) => {
  try {
    const bookings = await GuideBooking.find({ touristId: req.user.id }).sort({
      startDate: -1,
    });

    if (!bookings || bookings.length === 0) {
      return res.status(404).json({ message: "No bookings found" });
    }

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=all_my_guide_bookings.pdf"
    );
    doc.pipe(res);

    doc
      .fontSize(20)
      .font("Helvetica-Bold")
      .fillColor("#0D47A1")
      .text("Booking.Sudern - My Guide Bookings", { align: "center" })
      .moveDown(1);

    doc
      .fontSize(12)
      .font("Helvetica")
      .text(`Generated for: ${req.user.name || req.user.displayName || "Tourist"}`, {
        align: "center",
      })
      .text(`Total Bookings: ${bookings.length}`, { align: "center" })
      .moveDown(1);

    bookings.forEach((booking, index) => {
      if (index > 0) doc.addPage();

      doc
        .fontSize(14)
        .font("Helvetica-Bold")
        .fillColor("#0D47A1")
        .text(`Booking ${index + 1}`, { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .fillColor("#000000")
        .text(`Booking Code: ${booking.bookingCode}`)
        .text(`Status: ${booking.status.toUpperCase()}`)
        .text(`Guide: ${booking.guideName}`)
        .text(`Start Date: ${new Date(booking.startDate).toLocaleDateString()}`)
        .text(`End Date: ${new Date(booking.endDate).toLocaleDateString()}`)
        .text(`Total Days: ${booking.totalDays}`)
        .text(`People: ${booking.numberOfPeople}`)
        .text(`Meeting Point: ${booking.meetingPoint}`)
        .text(`Destination: ${booking.destination}`)
        .text(`Price per Day: Rs. ${Number(booking.pricePerDay || 0).toLocaleString()}`)
        .text(`Total Amount: Rs. ${Number(booking.totalAmount || 0).toLocaleString()}`)
        .moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error("Download all guide bookings error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// ============================================
// ✅ PUBLIC ROUTES
// ============================================

// Check Availability - Check if guide is available for date range
exports.checkAvailability = async (req, res) => {
  try {
    const { guideProfileId, startDate, endDate } = req.query;

    console.log("🔍 Checking availability for:", { guideProfileId, startDate, endDate });

    if (!guideProfileId || !startDate || !endDate) {
      return res.status(400).json({ message: "Guide ID, start date and end date required" });
    }

    if (!mongoose.Types.ObjectId.isValid(guideProfileId)) {
      return res.status(400).json({ message: "Invalid Guide ID format" });
    }

    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    if (start >= end) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    // Check for overlapping bookings
    const overlappingBookings = await GuideBooking.find({
      guideProfileId: new mongoose.Types.ObjectId(guideProfileId),
      status: { $in: ["pending", "confirmed"] },
      startDate: { $lt: end },
      endDate: { $gt: start },
    });

    const isAvailable = overlappingBookings.length === 0;

    // Get guide details
    const guideProfile = await Guide.findById(guideProfileId);
    const guideUser = await User.findById(guideProfile?.guideId).select("name email phoneNumber");

    res.json({
      available: isAvailable,
      guideDetails: {
        name: guideProfile?.displayName || guideUser?.name || "N/A",
        email: guideUser?.email || "N/A",
        phone: guideUser?.phoneNumber || guideProfile?.contactNumber || "N/A",
        languages: guideProfile?.languages || [],
        experience: guideProfile?.experienceYears || 0,
        bio: guideProfile?.shortDescription || "",
        pricePerDay: guideProfile?.pricePerDay || 5000,
        profileImage: guideProfile?.profilePicUrl || "",
      },
      overlappingBookings: overlappingBookings.length,
      message: isAvailable 
        ? "Guide is available for selected dates" 
        : "Guide is already booked for some of these dates",
    });
  } catch (error) {
    console.error("❌ ERROR in checkAvailability:", error);
    res.status(500).json({
      message: "Server error checking availability",
      error: error.message,
    });
  }
};

// Get Guide Details for Booking
exports.getGuideDetails = async (req, res) => {
  try {
    const { guideProfileId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(guideProfileId)) {
      return res.status(400).json({ message: "Invalid Guide ID format" });
    }

    const guideProfile = await Guide.findById(guideProfileId);
    if (!guideProfile) {
      return res.status(404).json({ message: "Guide not found" });
    }

    const guideUser = await User.findById(guideProfile.guideId).select("name email phoneNumber");

    res.json({
      id: guideProfile._id,
      name: guideProfile.displayName || guideUser?.name,
      email: guideUser?.email,
      phone: guideUser?.phoneNumber || guideProfile.contactNumber,
      languages: guideProfile.languages || [],
      experience: guideProfile.experienceYears || 0,
      bio: guideProfile.shortDescription || "",
      pricePerDay: guideProfile.pricePerDay || 5000,
      profileImage: guideProfile.profilePicUrl || "",
      rating: guideProfile.averageRating || 0,
      totalReviews: guideProfile.totalReviews || 0,
      city: guideProfile.city || "",
    });
  } catch (error) {
    console.error("❌ Error getting guide details:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ============================================
// ✅ TOURIST: CREATE Booking
// ============================================

exports.createBooking = async (req, res, next) => {
  try {
    console.log("🔍 Creating guide booking with data:", req.body);

    const {
      guideProfileId,
      guideName,
      startDate,
      endDate,
      numberOfPeople,
      meetingPoint,
      destination,
      specialRequests,
      languages,
      touristName,
      touristEmail,
      touristPhone,
    } = req.body;

    const missingFields = [];
    if (!guideProfileId) missingFields.push("guideProfileId");
    if (!guideName) missingFields.push("guideName");
    if (!startDate) missingFields.push("startDate");
    if (!endDate) missingFields.push("endDate");
    if (!numberOfPeople) missingFields.push("numberOfPeople");
    if (!meetingPoint) missingFields.push("meetingPoint");
    if (!destination) missingFields.push("destination");
    if (!touristName) missingFields.push("touristName");
    if (!touristEmail) missingFields.push("touristEmail");
    if (!touristPhone) missingFields.push("touristPhone");

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    if (!mongoose.Types.ObjectId.isValid(guideProfileId)) {
      return res.status(400).json({ message: "Invalid Guide Profile ID format" });
    }

    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    if (start >= end) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    const peopleCount = parseInt(numberOfPeople, 10);
    if (isNaN(peopleCount) || peopleCount < 1) {
      return res.status(400).json({ message: "Number of people must be at least 1" });
    }

    const guideProfile = await Guide.findById(guideProfileId);
    if (!guideProfile) {
      return res.status(404).json({ message: "Guide not found" });
    }

    const finalGuideId = guideProfile.guideId;
    if (!finalGuideId || !mongoose.Types.ObjectId.isValid(finalGuideId)) {
      return res.status(400).json({ message: "Invalid Guide User ID" });
    }

    // Check for overlapping bookings
    const overlappingBooking = await GuideBooking.findOne({
      guideProfileId: new mongoose.Types.ObjectId(guideProfileId),
      status: { $in: ["pending", "confirmed"] },
      startDate: { $lt: end },
      endDate: { $gt: start },
    });

    if (overlappingBooking) {
      return res.status(400).json({
        message: `Guide is already booked from ${new Date(overlappingBooking.startDate).toLocaleDateString()} to ${new Date(overlappingBooking.endDate).toLocaleDateString()}`,
      });
    }

    const totalDays = calculateTotalDays(start, end);
    const pricePerDay = guideProfile.pricePerDay || 5000;
    const totalAmount = pricePerDay * totalDays * peopleCount;

    const booking = await GuideBooking.create({
      bookingCode: generateBookingCode(),
      touristId: req.user.id,
      touristName,
      touristEmail,
      touristPhone,
      guideId: new mongoose.Types.ObjectId(finalGuideId),
      guideProfileId: new mongoose.Types.ObjectId(guideProfileId),
      guideName,
      startDate: start,
      endDate: end,
      totalDays,
      numberOfPeople: peopleCount,
      meetingPoint,
      destination,
      pricePerDay,
      totalAmount,
      specialRequests: specialRequests || "",
      languages: languages || guideProfile.languages || [],
      status: "pending",
      bookedAt: new Date(),
    });

    // Send emails
    try {
      await sendBookingCreatedToAdmin({
        bookingType: "Guide",
        booking,
      });

      const guideUser = await User.findById(finalGuideId);
      if (guideUser?.email) {
        await sendBookingCreatedToProvider({
          to: guideUser.email,
          bookingType: "Guide",
          booking,
          providerName: guideUser.name,
        });
      }

      await sendBookingStatusToUser({
        bookingType: "Guide",
        booking,
        status: "pending",
      });
    } catch (mailError) {
      console.error("❌ Guide create mail error:", mailError.message);
    }

    console.log(`✅ Guide booking created: ${booking.bookingCode}`);

    res.status(201).json({
      message: "Guide booking created successfully",
      booking,
    });
  } catch (error) {
    console.error("❌ Error creating guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ TOURIST: Get My Bookings
// ============================================

exports.getMyBookings = async (req, res, next) => {
  try {
    const bookings = await GuideBooking.find({ touristId: req.user.id }).sort({
      startDate: -1,
      createdAt: -1,
    });
    res.json(bookings);
  } catch (error) {
    console.error("❌ Error fetching tourist bookings:", error);
    next(error);
  }
};

// ============================================
// ✅ TOURIST: Get Booking By ID
// ============================================

exports.getBookingById = async (req, res, next) => {
  try {
    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (error) {
    console.error("❌ Error fetching booking by ID:", error);
    next(error);
  }
};

// ============================================
// ✅ TOURIST: Update Booking
// ============================================

exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: "pending",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be updated",
      });
    }

    const {
      startDate,
      endDate,
      numberOfPeople,
      meetingPoint,
      destination,
      specialRequests,
    } = req.body;

    let updates = {};

    if (startDate && endDate) {
      const newStart = normalizeDate(startDate);
      const newEnd = normalizeDate(endDate);

      if (newStart >= newEnd) {
        return res.status(400).json({ message: "End date must be after start date" });
      }

      // Check for overlapping bookings with other bookings
      const overlappingBooking = await GuideBooking.findOne({
        guideProfileId: booking.guideProfileId,
        status: { $in: ["pending", "confirmed"] },
        startDate: { $lt: newEnd },
        endDate: { $gt: newStart },
        _id: { $ne: booking._id },
      });

      if (overlappingBooking) {
        return res.status(400).json({
          message: `Guide is already booked from ${new Date(overlappingBooking.startDate).toLocaleDateString()} to ${new Date(overlappingBooking.endDate).toLocaleDateString()}`,
        });
      }

      const totalDays = calculateTotalDays(newStart, newEnd);
      updates.startDate = newStart;
      updates.endDate = newEnd;
      updates.totalDays = totalDays;
    }

    if (numberOfPeople !== undefined) {
      const peopleCount = parseInt(numberOfPeople, 10);
      if (isNaN(peopleCount) || peopleCount < 1) {
        return res.status(400).json({ message: "Number of people must be at least 1" });
      }
      updates.numberOfPeople = peopleCount;
    }

    if (meetingPoint !== undefined) updates.meetingPoint = meetingPoint;
    if (destination !== undefined) updates.destination = destination;
    if (specialRequests !== undefined) updates.specialRequests = specialRequests;

    // Recalculate total amount
    const finalStartDate = updates.startDate || booking.startDate;
    const finalEndDate = updates.endDate || booking.endDate;
    const finalTotalDays = updates.totalDays || booking.totalDays;
    const finalPeopleCount = updates.numberOfPeople || booking.numberOfPeople;
    const pricePerDay = booking.pricePerDay;

    updates.totalAmount = pricePerDay * finalTotalDays * finalPeopleCount;

    Object.assign(booking, updates);
    await booking.save();

    console.log(`✅ Guide booking updated: ${booking.bookingCode}`);
    res.json({ message: "Booking updated successfully", booking });
  } catch (error) {
    console.error("❌ Error updating guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ TOURIST: Cancel Booking
// ============================================

exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: { $in: ["pending", "confirmed"] },
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be cancelled",
      });
    }

    // Prevent cancellation of confirmed bookings if needed
    if (booking.status === "confirmed") {
      return res.status(400).json({
        message: "Confirmed bookings cannot be cancelled. Please contact the guide directly.",
      });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Guide",
        booking,
        status: "cancelled",
      });
    } catch (mailError) {
      console.error("❌ Guide cancel mail error:", mailError.message);
    }

    console.log(`✅ Guide booking cancelled: ${booking.bookingCode}`);
    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    console.error("❌ Error cancelling guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ TOURIST: Delete Booking
// ============================================

exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: "pending",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be deleted",
      });
    }

    await booking.deleteOne();

    console.log(`✅ Guide booking deleted: ${booking.bookingCode}`);
    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Get Guide Bookings
// ============================================

exports.getGuideBookings = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const bookings = await GuideBooking.find({
      guideProfileId: guideProfile._id,
    }).sort({ startDate: -1, createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error("❌ Error fetching guide bookings:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Get Booking By ID
// ============================================

exports.getGuideBookingById = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      guideProfileId: guideProfile._id,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json(booking);
  } catch (error) {
    console.error("❌ Error fetching guide booking by ID:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Confirm Booking
// ============================================

exports.confirmBooking = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      guideProfileId: guideProfile._id,
      status: "pending",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be confirmed",
      });
    }

    booking.status = "confirmed";
    booking.confirmedAt = new Date();
    booking.rejectedAt = undefined;
    booking.cancelledAt = undefined;

    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Guide",
        booking,
        status: "confirmed",
      });
    } catch (mailError) {
      console.error("❌ Guide confirm mail error:", mailError.message);
    }

    console.log(`✅ Guide booking confirmed: ${booking.bookingCode}`);
    res.json({ message: "Booking confirmed successfully", booking });
  } catch (error) {
    console.error("❌ Error confirming guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Reject Booking
// ============================================

exports.rejectBooking = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      guideProfileId: guideProfile._id,
      status: "pending",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be rejected",
      });
    }

    booking.status = "rejected";
    booking.rejectedAt = new Date();
    booking.confirmedAt = undefined;
    booking.completedAt = undefined;

    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Guide",
        booking,
        status: "rejected",
      });
    } catch (mailError) {
      console.error("❌ Guide reject mail error:", mailError.message);
    }

    console.log(`✅ Guide booking rejected: ${booking.bookingCode}`);
    res.json({ message: "Booking rejected successfully", booking });
  } catch (error) {
    console.error("❌ Error rejecting guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Complete Booking
// ============================================

exports.completeBooking = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      guideProfileId: guideProfile._id,
      status: "confirmed",
    });

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or cannot be completed",
      });
    }

    booking.status = "completed";
    booking.completedAt = new Date();

    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Guide",
        booking,
        status: "completed",
      });
    } catch (mailError) {
      console.error("❌ Guide complete mail error:", mailError.message);
    }

    console.log(`✅ Guide booking completed: ${booking.bookingCode}`);
    res.json({ message: "Booking completed successfully", booking });
  } catch (error) {
    console.error("❌ Error completing guide booking:", error);
    next(error);
  }
};

// ============================================
// ✅ GUIDE: Delete Booking
// ============================================

exports.deleteBookingGuide = async (req, res, next) => {
  try {
    const guideProfile = await getGuideProfileByUserId(req.user.id);

    if (!guideProfile) {
      return res.status(404).json({ message: "Guide profile not found" });
    }

    const booking = await GuideBooking.findOne({
      _id: req.params.id,
      guideProfileId: guideProfile._id,
    });

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (!["rejected", "completed", "cancelled"].includes(booking.status)) {
      return res.status(400).json({
        message: "Only rejected, completed, or cancelled bookings can be deleted by guide",
      });
    }

    await booking.deleteOne();

    console.log(`✅ Guide booking deleted by guide: ${booking.bookingCode}`);
    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("❌ Error deleting guide booking by guide:", error);
    next(error);
  }
};