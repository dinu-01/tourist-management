// backend/controllers/vehicleBookingController.js
const User = require("../models/User");
const {
  sendBookingCreatedToAdmin,
  sendBookingCreatedToProvider,
  sendBookingStatusToUser,
} = require("../services/emailService");
const mongoose = require("mongoose");
const VehicleBooking = require("../models/VehicleBooking");
const VehicleCenter = require("../models/VehicleCenter");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

function generateBookingCode() {
  return (
    "VBK-" +
    Date.now().toString(36).toUpperCase() +
    Math.random().toString(36).substring(2, 6).toUpperCase()
  );
}

function toStartOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function toEndOfDayExclusive(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() + 1);
  return x;
}

function overlapQuery(start, end) {
  return {
    pickupDate: { $lt: end },
    returnDate: { $gt: start },
  };
}

// ============================================
// ✅ Generate PDF for Vehicle Booking
// ============================================
const generateVehicleBookingPDF = (booking) => {
  return new Promise((resolve, reject) => {
    try {
      const filename = `vehicle_booking_${booking.bookingCode}_${Date.now()}.pdf`;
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
        .text("Vehicle Booking Confirmation Slip", { align: "center" })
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
        .text(`Booking Date: ${new Date(booking.bookedAt || booking.createdAt).toLocaleString()}`)
        .text(`Status: ${String(booking.status || "").toUpperCase()}`)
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

      // Vehicle & Center Information
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Vehicle Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Center: ${booking.centerName || "N/A"}`)
        .text(`Vehicle: ${booking.vehicleName}`)
        .text(`Vehicle Type: ${booking.vehicleType}`)
        .text(`Quantity: ${booking.quantity} vehicle(s)`)
        .moveDown(0.5);

      // Rental Details
      const pickupDate = new Date(booking.pickupDate);
      const returnDate = new Date(booking.returnDate);

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Rental Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Pickup Date: ${pickupDate.toLocaleDateString()}`)
        .text(`Return Date: ${returnDate.toLocaleDateString()}`)
        .text(`Total Days: ${booking.totalDays}`)
        .text(`Pickup Location: ${booking.pickupLocation || "N/A"}`)
        .moveDown(0.5);

      // Payment Details
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Payment Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Price per Day: Rs. ${Number(booking.pricePerDay || 0).toLocaleString()}`)
        .font("Helvetica-Bold")
        .text(`Total Amount: Rs. ${Number(booking.totalAmount || 0).toLocaleString()}`)
        .font("Helvetica")
        .text(`Payment Status: ${String(booking.paymentStatus || "pending").toUpperCase()}`)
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
        .text("This is a computer-generated document. No signature is required.", {
          align: "center",
        })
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
// ✅ Download PDF for Vehicle Booking
// ============================================
exports.downloadBookingPDF = async (req, res) => {
  try {
    const booking = await VehicleBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check authorization - tourist or owner can download
    if (booking.touristId.toString() !== req.user.id && booking.ownerId?.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to download this booking",
      });
    }

    const pdfPath = await generateVehicleBookingPDF(booking);
    const pdfBuffer = fs.readFileSync(pdfPath);

    fs.unlinkSync(pdfPath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=vehicle_booking_${booking.bookingCode}.pdf`
    );
    res.send(pdfBuffer);
  } catch (error) {
    console.error("PDF download error:", error);
    res.status(500).json({
      message: "Error generating PDF",
      error: error.message,
    });
  }
};

// ============================================
// ✅ PUBLIC: Availability Check
// ============================================
exports.checkAvailability = async (req, res) => {
  try {
    const { centerId, vehicleId, pickupDate, returnDate, quantity, excludeBookingId } = req.query;

    if (!centerId || !vehicleId || !pickupDate || !returnDate) {
      return res.status(400).json({ message: "Missing required parameters" });
    }

    if (!mongoose.Types.ObjectId.isValid(centerId) || !mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    const q = Math.max(1, parseInt(quantity || "1", 10));
    const start = toStartOfDay(pickupDate);
    const end = toEndOfDayExclusive(returnDate);

    if (!(start < end)) {
      return res.status(400).json({ message: "Return date must be after pickup date" });
    }

    const center = await VehicleCenter.findById(centerId);
    if (!center) return res.status(404).json({ message: "Center not found" });

    const vehicle = center.vehicles.id(vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const query = {
      centerId: new mongoose.Types.ObjectId(centerId),
      vehicleId: new mongoose.Types.ObjectId(vehicleId),
      status: { $in: ["pending", "confirmed"] },
      ...overlapQuery(start, end),
    };

    if (excludeBookingId && mongoose.Types.ObjectId.isValid(excludeBookingId)) {
      query._id = { $ne: new mongoose.Types.ObjectId(excludeBookingId) };
    }

    const existing = await VehicleBooking.find(query);

    const bookedQty = existing.reduce((sum, b) => sum + (b.quantity || 0), 0);
    const available = (vehicle.availableCount || 0) - bookedQty;

    return res.json({
      available: available >= q,
      availableCount: vehicle.availableCount || 0,
      alreadyBooked: bookedQty,
      remaining: available,
      requested: q,
      pricePerDay: vehicle.pricePerDay || 0,
    });
  } catch (err) {
    console.error("❌ checkAvailability error:", err);
    return res.status(500).json({ message: "Server error checking availability" });
  }
};

// ============================================
// ✅ TOURIST: Create Booking
// ============================================
exports.createBooking = async (req, res, next) => {
  try {
    const {
      centerId,
      vehicleId,
      pickupDate,
      returnDate,
      quantity,
      pickupLocation,
      destination,
      specialRequests,
      touristName,
      touristEmail,
      touristPhone,
    } = req.body;

    const missing = [];
    if (!centerId) missing.push("centerId");
    if (!vehicleId) missing.push("vehicleId");
    if (!pickupDate) missing.push("pickupDate");
    if (!returnDate) missing.push("returnDate");
    if (!pickupLocation) missing.push("pickupLocation");
    if (!touristName) missing.push("touristName");
    if (!touristEmail) missing.push("touristEmail");
    if (!touristPhone) missing.push("touristPhone");

    if (missing.length) {
      return res.status(400).json({ message: `Missing required fields: ${missing.join(", ")}` });
    }

    if (!mongoose.Types.ObjectId.isValid(centerId) || !mongoose.Types.ObjectId.isValid(vehicleId)) {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    const start = toStartOfDay(pickupDate);
    const end = toEndOfDayExclusive(returnDate);

    if (!(start < end)) {
      return res.status(400).json({ message: "Return date must be after pickup date" });
    }

    const q = Math.max(1, parseInt(quantity || "1", 10));

    const center = await VehicleCenter.findById(centerId);
    if (!center) return res.status(404).json({ message: "Center not found" });

    const vehicle = center.vehicles.id(vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const existing = await VehicleBooking.find({
      centerId: new mongoose.Types.ObjectId(centerId),
      vehicleId: new mongoose.Types.ObjectId(vehicleId),
      status: { $in: ["pending", "confirmed"] },
      ...overlapQuery(start, end),
    });

    const bookedQty = existing.reduce((sum, b) => sum + (b.quantity || 0), 0);
    const remaining = (vehicle.availableCount || 0) - bookedQty;

    if (remaining < q) {
      return res.status(400).json({
        message: `Not available. Only ${Math.max(0, remaining)} vehicles available`,
      });
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const totalDays = Math.max(1, Math.round((end - start) / msPerDay));
    const pricePerDay = vehicle.pricePerDay || 0;
    const subtotal = pricePerDay * totalDays * q;
    const totalAmount = subtotal;

    const booking = await VehicleBooking.create({
      bookingCode: generateBookingCode(),
      touristId: req.user.id,
      touristName,
      touristEmail,
      touristPhone,
      centerId: new mongoose.Types.ObjectId(centerId),
      centerName: center.centerName,
      ownerId: center.ownerId,
      vehicleId: new mongoose.Types.ObjectId(vehicleId),
      vehicleName: vehicle.vehicleName,
      vehicleType: vehicle.vehicleType,
      pickupDate: start,
      returnDate: end,
      quantity: q,
      pickupLocation,
      destination: destination || "",
      specialRequests: specialRequests || "",
      pricePerDay,
      totalDays,
      subtotal,
      totalAmount,
      status: "pending",
      paymentStatus: "pending",
      bookedAt: new Date(),
    });

    try {
      await sendBookingCreatedToAdmin({
        bookingType: "Vehicle",
        booking,
      });

      const owner = await User.findById(center.ownerId);
      if (owner?.email) {
        await sendBookingCreatedToProvider({
          to: owner.email,
          bookingType: "Vehicle",
          booking,
          providerName: owner.name,
        });
      }

      await sendBookingStatusToUser({
        bookingType: "Vehicle",
        booking,
        status: "pending",
      });
    } catch (mailError) {
      console.error("❌ Vehicle create mail error:", mailError.message);
    }

    return res.status(201).json({ message: "Booking created", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ TOURIST: Get My Bookings
exports.getMyBookings = async (req, res, next) => {
  try {
    console.log("🔍 Fetching bookings for tourist:", req.user.id);
    const bookings = await VehicleBooking.find({ touristId: req.user.id }).sort({ createdAt: -1 });
    console.log(`✅ Found ${bookings.length} bookings`);
    res.json(bookings);
  } catch (err) {
    console.error("❌ Error in getMyBookings:", err);
    next(err);
  }
};

// ✅ TOURIST: Get Booking By ID
exports.getBookingById = async (req, res, next) => {
  try {
    const b = await VehicleBooking.findOne({ _id: req.params.id, touristId: req.user.id });
    if (!b) return res.status(404).json({ message: "Booking not found" });
    res.json(b);
  } catch (err) {
    next(err);
  }
};

// ✅ TOURIST: Update Booking
exports.updateBooking = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: "pending",
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be updated" });

    const {
      pickupDate,
      returnDate,
      quantity,
      pickupLocation,
      destination,
      specialRequests,
    } = req.body;

    const newStart = pickupDate ? toStartOfDay(pickupDate) : booking.pickupDate;
    const newEnd = returnDate ? toEndOfDayExclusive(returnDate) : booking.returnDate;

    if (!(newStart < newEnd)) {
      return res.status(400).json({ message: "Return date must be after pickup date" });
    }

    const newQty = quantity ? Math.max(1, parseInt(quantity, 10)) : booking.quantity;

    const center = await VehicleCenter.findById(booking.centerId);
    if (!center) return res.status(404).json({ message: "Center not found" });

    const vehicle = center.vehicles.id(booking.vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const existing = await VehicleBooking.find({
      _id: { $ne: booking._id },
      centerId: booking.centerId,
      vehicleId: booking.vehicleId,
      status: { $in: ["pending", "confirmed"] },
      ...overlapQuery(newStart, newEnd),
    });

    const bookedQty = existing.reduce((sum, b) => sum + (b.quantity || 0), 0);
    const remaining = (vehicle.availableCount || 0) - bookedQty;

    if (remaining < newQty) {
      return res.status(400).json({
        message: `Not available. Only ${Math.max(0, remaining)} vehicles available`,
      });
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const totalDays = Math.max(1, Math.round((newEnd - newStart) / msPerDay));
    const pricePerDay = vehicle.pricePerDay || booking.pricePerDay || 0;
    const subtotal = pricePerDay * totalDays * newQty;
    const totalAmount = subtotal;

    booking.pickupDate = newStart;
    booking.returnDate = newEnd;
    booking.quantity = newQty;
    booking.totalDays = totalDays;
    booking.pricePerDay = pricePerDay;
    booking.subtotal = subtotal;
    booking.totalAmount = totalAmount;

    if (pickupLocation) booking.pickupLocation = pickupLocation;
    if (destination !== undefined) booking.destination = destination;
    if (specialRequests !== undefined) booking.specialRequests = specialRequests;

    await booking.save();
    res.json({ message: "Booking updated", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ TOURIST: Cancel Booking
exports.cancelBooking = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: { $in: ["pending", "confirmed"] },
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be cancelled" });

    // Prevent cancellation of confirmed bookings
    if (booking.status === "confirmed") {
      return res.status(400).json({ 
        message: "Confirmed bookings cannot be cancelled. Please contact the vehicle center directly." 
      });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Vehicle",
        booking,
        status: "cancelled",
      });
    } catch (mailError) {
      console.error("❌ Vehicle cancel mail error:", mailError.message);
    }

    res.json({ message: "Booking cancelled", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ TOURIST: Delete Booking
exports.deleteBooking = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      touristId: req.user.id,
      status: "pending",
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be deleted" });

    await booking.deleteOne();
    res.json({ message: "Booking deleted" });
  } catch (err) {
    next(err);
  }
};

// ✅ OWNER: Get Owner Bookings
exports.getOwnerBookings = async (req, res, next) => {
  try {
    const bookings = await VehicleBooking.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    next(err);
  }
};

// ✅ OWNER: Get Center Bookings
exports.getCenterBookings = async (req, res, next) => {
  try {
    const { centerId } = req.params;

    const center = await VehicleCenter.findOne({
      _id: centerId,
      ownerId: req.user.id,
    });

    if (!center) {
      return res.status(404).json({ message: "Center not found" });
    }

    const bookings = await VehicleBooking.find({
      centerId: new mongoose.Types.ObjectId(centerId),
    }).sort({ createdAt: -1 });

    res.json(bookings);
  } catch (err) {
    console.error("❌ Error getting center bookings:", err);
    next(err);
  }
};

// ✅ OWNER: Confirm Booking
exports.confirmBooking = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      ownerId: req.user.id,
      status: "pending",
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be confirmed" });

    booking.status = "confirmed";
    booking.confirmedAt = new Date();
    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Vehicle",
        booking,
        status: "confirmed",
      });
    } catch (mailError) {
      console.error("❌ Vehicle confirm mail error:", mailError.message);
    }

    res.json({ message: "Booking confirmed", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ OWNER: Reject Booking
exports.rejectBooking = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      ownerId: req.user.id,
      status: "pending",
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be rejected" });

    booking.status = "rejected";
    booking.rejectedAt = new Date();
    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Vehicle",
        booking,
        status: "rejected",
      });
    } catch (mailError) {
      console.error("❌ Vehicle reject mail error:", mailError.message);
    }

    res.json({ message: "Booking rejected", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ OWNER: Cancel Booking
exports.cancelBookingOwner = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({
      _id: req.params.id,
      ownerId: req.user.id,
      status: { $in: ["pending", "confirmed"] },
    });

    if (!booking) return res.status(404).json({ message: "Booking not found or cannot be cancelled" });

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    await booking.save();

    try {
      await sendBookingStatusToUser({
        bookingType: "Vehicle",
        booking,
        status: "cancelled",
      });
    } catch (mailError) {
      console.error("❌ Vehicle owner cancel mail error:", mailError.message);
    }

    res.json({ message: "Booking cancelled by owner", booking });
  } catch (err) {
    next(err);
  }
};

// ✅ OWNER: Delete Booking
exports.deleteBookingOwner = async (req, res, next) => {
  try {
    const booking = await VehicleBooking.findOne({ _id: req.params.id, ownerId: req.user.id });
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    await booking.deleteOne();
    res.json({ message: "Booking deleted by owner" });
  } catch (err) {
    next(err);
  }
};