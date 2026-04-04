// backend/controllers/bookingController.js
const Booking = require("../models/Booking");
const Hotel = require("../models/Hotel");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// ============================================
// HELPERS
// ============================================

// Normalize date to midnight for safer date-only comparison
function normalizeDate(dateValue) {
  const d = new Date(dateValue);
  d.setHours(0, 0, 0, 0);
  return d;
}

// Get room from hotel
function findRoomFromHotel(hotel, roomId) {
  return hotel.rooms.find((r) => r._id.toString() === roomId.toString());
}

// Get overlapping bookings for same hotel + room
async function getOverlappingBookings({
  hotelId,
  roomId,
  checkIn,
  checkOut,
  excludeBookingId = null,
}) {
  const query = {
    hotelId,
    roomId,
    status: { $in: ["pending", "confirmed"] },
    checkInDate: { $lt: checkOut },
    checkOutDate: { $gt: checkIn },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Booking.find(query);
}

// Calculate booked room count inside same period
function getAlreadyBookedRooms(bookings) {
  return bookings.reduce((sum, booking) => {
    return sum + Number(booking.numberOfRooms || 0);
  }, 0);
}

// Generate PDF
const generateBookingPDF = (booking) => {
  return new Promise((resolve, reject) => {
    try {
      const filename = `booking_${booking.bookingCode}_${Date.now()}.pdf`;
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
        .text("Booking Confirmation Slip", { align: "center" })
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

      // Hotel & Room Information
      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Accommodation Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Hotel: ${booking.hotelName}`)
        .text(`Room Type: ${booking.roomType}`)
        .text(`Number of Rooms: ${booking.numberOfRooms}`)
        .text(`Number of Guests: ${booking.numberOfGuests}`)
        .moveDown(0.5);

      // Stay Details
      const checkIn = new Date(booking.checkInDate);
      const checkOut = new Date(booking.checkOutDate);

      doc
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Stay Details", { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .font("Helvetica")
        .text(`Check-in Date: ${checkIn.toLocaleDateString()}`)
        .text(`Check-out Date: ${checkOut.toLocaleDateString()}`)
        .text(`Total Nights: ${booking.totalNights}`)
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
        .text(`Price per Night: Rs. ${Number(booking.pricePerNight || 0).toLocaleString()}`)
        .text(`Subtotal: Rs. ${Number(booking.subtotal || 0).toLocaleString()}`)
        .font("Helvetica-Bold")
        .text(`Total Amount: Rs. ${Number(booking.totalAmount || 0).toLocaleString()}`)
        .font("Helvetica")
        .text(`Payment Status: ${String(booking.paymentStatus || "").toUpperCase()}`)
        .text(`Payment Method: ${booking.paymentMethod || "cash"}`)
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
// TOURIST CONTROLLERS
// ============================================

// Create a new booking
exports.createBooking = async (req, res) => {
  try {
    console.log("📥 Received booking request body:", req.body);
    console.log("👤 User from token:", req.user);

    const {
      hotelId,
      roomId,
      roomType,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      numberOfRooms,
      pricePerNight,
      specialRequests,
      touristName,
      touristEmail,
      touristPhone,
    } = req.body;

    // ✅ Validate required fields
    if (!hotelId || !roomId || !roomType || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        message: "hotelId, roomId, roomType, checkInDate, checkOutDate are required",
      });
    }

    // ✅ Get tourist info from body or from user token
    const finalTouristName = touristName || req.user.name || req.user.displayName || "Guest";
    const finalTouristEmail = touristEmail || req.user.email;
    const finalTouristPhone = touristPhone || req.user.phoneNumber || "";

    if (!finalTouristEmail) {
      return res.status(400).json({
        message: "Tourist email is required",
      });
    }

    const checkIn = normalizeDate(checkInDate);
    const checkOut = normalizeDate(checkOutDate);
    const today = normalizeDate(new Date());

    const requestedGuests = Number(numberOfGuests || 1);
    const requestedRooms = Number(numberOfRooms || 1);
    const nightlyPrice = Number(pricePerNight || 0);

    if (checkIn >= checkOut) {
      return res.status(400).json({
        message: "Check-out date must be after check-in date",
      });
    }

    if (checkIn < today) {
      return res.status(400).json({
        message: "Check-in date cannot be in the past",
      });
    }

    if (requestedRooms <= 0) {
      return res.status(400).json({
        message: "Number of rooms must be at least 1",
      });
    }

    if (requestedGuests <= 0) {
      return res.status(400).json({
        message: "Number of guests must be at least 1",
      });
    }

    if (nightlyPrice < 0) {
      return res.status(400).json({
        message: "Invalid price per night",
      });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    const room = findRoomFromHotel(hotel, roomId);
    if (!room) {
      console.log(`❌ Room not found. RoomId: ${roomId}`);
      console.log(`Available rooms:`, hotel.rooms.map(r => ({ id: r._id.toString(), type: r.roomType })));
      return res.status(404).json({ message: "Room not found" });
    }

    console.log(`✅ Room found: ${room.roomType}, Available: ${room.availableRoomCount}`);

    const totalAvailableRooms = Number(room.availableRoomCount || 0);

    const overlappingBookings = await getOverlappingBookings({
      hotelId,
      roomId,
      checkIn,
      checkOut,
    });

    const alreadyBookedRooms = getAlreadyBookedRooms(overlappingBookings);
    const remainingRooms = totalAvailableRooms - alreadyBookedRooms;

    console.log(`📊 Total available: ${totalAvailableRooms}, Already booked: ${alreadyBookedRooms}, Remaining: ${remainingRooms}, Requested: ${requestedRooms}`);

    if (remainingRooms < requestedRooms) {
      return res.status(400).json({
        message: `Only ${Math.max(remainingRooms, 0)} room(s) available for selected dates`,
      });
    }

    const totalNights = Math.ceil(
      (checkOut - checkIn) / (1000 * 60 * 60 * 24)
    );

    const subtotal = nightlyPrice * totalNights * requestedRooms;
    const totalAmount = subtotal; // ✅ no tax

    const bookingCode = `BOOK-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`;

    const booking = new Booking({
      bookingCode,
      touristId: req.user.id,
      touristName: finalTouristName,
      touristEmail: finalTouristEmail,
      touristPhone: finalTouristPhone,
      hotelId,
      hotelName: hotel.hotelName,
      roomId,
      roomType,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests: requestedGuests,
      numberOfRooms: requestedRooms,
      pricePerNight: nightlyPrice,
      totalNights,
      subtotal,
      taxAmount: 0, // ✅ tax removed
      totalAmount,
      specialRequests: specialRequests || "",
      status: "pending",
      paymentStatus: "pending",
      paymentMethod: "cash",
      bookedAt: new Date(),
    });

    await booking.save();

    console.log(`✅ Booking created: ${bookingCode}`);

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);
    res.status(500).json({
      message: "Error creating booking",
      error: error.message,
    });
  }
};

// Download PDF
exports.downloadBookingPDF = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.touristId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to download this booking",
      });
    }

    const pdfPath = await generateBookingPDF(booking);
    const pdfBuffer = fs.readFileSync(pdfPath);

    fs.unlinkSync(pdfPath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=booking_${booking.bookingCode}.pdf`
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

// Get booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (
      booking.touristId.toString() !== req.user.id &&
      req.user.role !== "hotelOwner"
    ) {
      return res.status(403).json({
        message: "Unauthorized to view this booking",
      });
    }

    res.json(booking);
  } catch (error) {
    console.error("Get booking error:", error);
    res.status(500).json({ message: "Error fetching booking" });
  }
};

// Get tourist bookings
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ touristId: req.user.id }).sort({
      createdAt: -1,
    });

    res.json(bookings);
  } catch (error) {
    console.error("Get my bookings error:", error);
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.touristId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to cancel this booking",
      });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking already cancelled" });
    }

    if (booking.status === "completed") {
      return res.status(400).json({
        message: "Cannot cancel completed booking",
      });
    }

    if (normalizeDate(booking.checkInDate) < normalizeDate(new Date())) {
      return res.status(400).json({
        message: "Cannot cancel past bookings",
      });
    }

    booking.status = "cancelled";
    booking.cancelledAt = new Date();

    await booking.save();

    res.json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel booking error:", error);
    res.status(500).json({ message: "Error cancelling booking" });
  }
};

// Update booking
exports.updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.touristId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to update this booking",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be updated",
      });
    }

    const allowedUpdates = [
      "checkInDate",
      "checkOutDate",
      "numberOfGuests",
      "numberOfRooms",
      "specialRequests",
    ];

    const updates = req.body || {};

    for (const key of allowedUpdates) {
      if (updates[key] !== undefined) {
        booking[key] = updates[key];
      }
    }

    const updatedCheckIn = normalizeDate(booking.checkInDate);
    const updatedCheckOut = normalizeDate(booking.checkOutDate);
    const updatedRooms = Number(booking.numberOfRooms || 0);
    const updatedGuests = Number(booking.numberOfGuests || 0);

    if (updatedCheckIn >= updatedCheckOut) {
      return res.status(400).json({
        message: "Check-out date must be after check-in date",
      });
    }

    if (updatedCheckIn < normalizeDate(new Date())) {
      return res.status(400).json({
        message: "Check-in date cannot be in the past",
      });
    }

    if (updatedRooms <= 0) {
      return res.status(400).json({
        message: "Number of rooms must be at least 1",
      });
    }

    if (updatedGuests <= 0) {
      return res.status(400).json({
        message: "Number of guests must be at least 1",
      });
    }

    const hotel = await Hotel.findById(booking.hotelId);
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    const room = findRoomFromHotel(hotel, booking.roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const overlappingBookings = await getOverlappingBookings({
      hotelId: booking.hotelId,
      roomId: booking.roomId,
      checkIn: updatedCheckIn,
      checkOut: updatedCheckOut,
      excludeBookingId: booking._id,
    });

    const alreadyBookedRooms = getAlreadyBookedRooms(overlappingBookings);
    const totalAvailableRooms = Number(room.availableRoomCount || 0);
    const remainingRooms = totalAvailableRooms - alreadyBookedRooms;

    if (remainingRooms < updatedRooms) {
      return res.status(400).json({
        message: `Only ${Math.max(remainingRooms, 0)} room(s) available for selected dates`,
      });
    }

    booking.checkInDate = updatedCheckIn;
    booking.checkOutDate = updatedCheckOut;
    booking.numberOfRooms = updatedRooms;
    booking.numberOfGuests = updatedGuests;

    booking.totalNights = Math.ceil(
      (updatedCheckOut - updatedCheckIn) / (1000 * 60 * 60 * 24)
    );
    booking.subtotal =
      Number(booking.pricePerNight || 0) *
      booking.totalNights *
      booking.numberOfRooms;
    booking.taxAmount = 0; // ✅ no tax
    booking.totalAmount = booking.subtotal;

    await booking.save();

    res.json({
      message: "Booking updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update booking error:", error);
    res.status(500).json({ message: "Error updating booking" });
  }
};

// Delete booking by tourist
exports.deleteBookingTourist = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.touristId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to delete this booking",
      });
    }

    if (booking.status !== "pending" && booking.status !== "rejected") {
      return res.status(400).json({
        message: "Only pending or rejected bookings can be deleted",
      });
    }

    await booking.deleteOne();

    res.json({ message: "Booking deleted successfully" });
  } catch (error) {
    console.error("Delete booking error:", error);
    res.status(500).json({ message: "Error deleting booking" });
  }
};

// Check room availability
exports.checkAvailability = async (req, res) => {
  try {
    const {
      hotelId,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfRooms,
      excludeBookingId,
    } = req.query;

    if (!hotelId || !roomId || !checkInDate || !checkOutDate) {
      return res.status(400).json({
        message: "hotelId, roomId, checkInDate and checkOutDate are required",
      });
    }

    const checkIn = normalizeDate(checkInDate);
    const checkOut = normalizeDate(checkOutDate);
    const requestedRooms = Number(numberOfRooms || 1);

    if (checkIn >= checkOut) {
      return res.status(400).json({
        message: "Check-out date must be after check-in date",
      });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }

    const room = findRoomFromHotel(hotel, roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const overlappingBookings = await getOverlappingBookings({
      hotelId,
      roomId,
      checkIn,
      checkOut,
      excludeBookingId,
    });

    const alreadyBookedRooms = getAlreadyBookedRooms(overlappingBookings);
    const totalAvailableRooms = Number(room.availableRoomCount || 0);
    const remainingRooms = totalAvailableRooms - alreadyBookedRooms;
    const isAvailable = remainingRooms >= requestedRooms;

    res.json({
      available: isAvailable,
      totalAvailableRooms,
      alreadyBookedRooms,
      remainingRooms: Math.max(remainingRooms, 0),
      requestedRooms,
      message: isAvailable
        ? "Room is available"
        : `Only ${Math.max(remainingRooms, 0)} room(s) available for selected dates`,
    });
  } catch (error) {
    console.error("Check availability error:", error);
    res.status(500).json({ message: "Error checking availability" });
  }
};

// ============================================
// HOTEL OWNER CONTROLLERS
// ============================================

// Get hotel bookings
exports.getHotelBookings = async (req, res) => {
  try {
    const { hotelId } = req.params;

    const hotel = await Hotel.findById(hotelId);
    if (!hotel || hotel.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to view these bookings",
      });
    }

    const bookings = await Booking.find({ hotelId }).sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error("Get hotel bookings error:", error);
    res.status(500).json({ message: "Error fetching hotel bookings" });
  }
};

// Confirm booking
exports.confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const hotel = await Hotel.findById(booking.hotelId);
    if (!hotel || hotel.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to confirm this booking",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be confirmed",
      });
    }

    booking.status = "confirmed";
    booking.confirmedAt = new Date();

    await booking.save();

    res.json({
      message: "Booking confirmed successfully",
      booking,
    });
  } catch (error) {
    console.error("Confirm booking error:", error);
    res.status(500).json({ message: "Error confirming booking" });
  }
};

// Reject booking
exports.rejectBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const hotel = await Hotel.findById(booking.hotelId);
    if (!hotel || hotel.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to reject this booking",
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        message: "Only pending bookings can be rejected",
      });
    }

    booking.status = "rejected";
    booking.rejectedAt = new Date();

    await booking.save();

    res.json({
      message: "Booking rejected successfully",
      booking,
    });
  } catch (error) {
    console.error("Reject booking error:", error);
    res.status(500).json({ message: "Error rejecting booking" });
  }
};

// Complete booking
exports.completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const hotel = await Hotel.findById(booking.hotelId);
    if (!hotel || hotel.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to complete this booking",
      });
    }

    if (booking.status !== "confirmed") {
      return res.status(400).json({
        message: "Only confirmed bookings can be completed",
      });
    }

    booking.status = "completed";
    booking.completedAt = new Date();

    await booking.save();

    res.json({
      message: "Booking completed successfully",
      booking,
    });
  } catch (error) {
    console.error("Complete booking error:", error);
    res.status(500).json({ message: "Error completing booking" });
  }
};

// ✅ UPDATED: Delete booking by hotel owner - Can delete in ANY status
exports.deleteBookingHotelOwner = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const hotel = await Hotel.findById(booking.hotelId);
    if (!hotel || hotel.ownerId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "Unauthorized to delete this booking",
      });
    }

    
    
    console.log(`Hotel owner ${req.user.id} deleting booking ${booking.bookingCode} with status: ${booking.status}`);

    await booking.deleteOne();

    res.json({ 
      message: "Booking deleted successfully",
      deletedBookingId: booking._id,
      bookingCode: booking.bookingCode
    });
  } catch (error) {
    console.error("Delete booking error:", error);
    res.status(500).json({ message: "Error deleting booking" });
  }
};