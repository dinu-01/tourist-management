// backend/controllers/adminPDFController.js
const User = require("../models/User");
const Booking = require("../models/Booking");
const GuideBooking = require("../models/GuideBooking");
const VehicleBooking = require("../models/VehicleBooking");
const Hotel = require("../models/Hotel");
const VehicleCenter = require("../models/VehicleCenter");
const Guide = require("../models/Guide");
const ProviderProfile = require("../models/ProviderProfile");
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Ensure temp directory exists
const tempDir = path.join(__dirname, "../temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Generate All Bookings PDF
exports.downloadAllBookingsPDF = async (req, res) => {
  try {
    console.log("Downloading all bookings PDF");

    const [hotelBookings, guideBookings, vehicleBookings] = await Promise.all([
      Booking.find().sort({ createdAt: -1 }),
      GuideBooking.find().sort({ createdAt: -1 }),
      VehicleBooking.find().sort({ createdAt: -1 })
    ]);

    const totalBookings = hotelBookings.length + guideBookings.length + vehicleBookings.length;

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=all_bookings_report.pdf');
    doc.pipe(res);

    // Header
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Booking.Sudern - Complete Booking Report', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(12)
       .font('Helvetica')
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' })
       .text(`Total Bookings: ${totalBookings}`, { align: 'center' })
       .moveDown(1);

    // Hotel Bookings Section
    if (hotelBookings.length > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text('🏨 Hotel Bookings', { underline: true })
         .moveDown(0.5);
      
      hotelBookings.forEach((booking, index) => {
        doc.fontSize(9)
           .font('Helvetica')
           .fillColor('#000000')
           .text(`${index + 1}. ${booking.bookingCode} - ${booking.hotelName} - ${booking.touristName} - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
           .moveDown(0.2);
      });
      doc.moveDown(0.5);
    }

    // Guide Bookings Section
    if (guideBookings.length > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text('👨‍🏫 Guide Bookings', { underline: true })
         .moveDown(0.5);
      
      guideBookings.forEach((booking, index) => {
        doc.fontSize(9)
           .font('Helvetica')
           .fillColor('#000000')
           .text(`${index + 1}. ${booking.bookingCode} - ${booking.guideName} - ${booking.touristName} - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
           .moveDown(0.2);
      });
      doc.moveDown(0.5);
    }

    // Vehicle Bookings Section
    if (vehicleBookings.length > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text('🚗 Vehicle Bookings', { underline: true })
         .moveDown(0.5);
      
      vehicleBookings.forEach((booking, index) => {
        doc.fontSize(9)
           .font('Helvetica')
           .fillColor('#000000')
           .text(`${index + 1}. ${booking.bookingCode} - ${booking.vehicleName} - ${booking.touristName} - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
           .moveDown(0.2);
      });
    }

    doc.end();
    
  } catch (error) {
    console.error("Download all bookings error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// ✅ NEW: Download All Users PDF
exports.downloadAllUsersPDF = async (req, res) => {
  try {
    console.log("Downloading all users PDF");

    const users = await User.find({})
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    const totalUsers = users.length;

    // Count users by role
    const roleCounts = {
      tourist: users.filter(u => u.role === "tourist").length,
      hotelOwner: users.filter(u => u.role === "hotelOwner").length,
      guide: users.filter(u => u.role === "guide").length,
      vehicleOwner: users.filter(u => u.role === "vehicleOwner").length,
      admin: users.filter(u => u.role === "admin").length,
    };

    // Get all provider profiles
    const providerProfiles = await ProviderProfile.find({});
    const profileMap = {};
    providerProfiles.forEach(profile => {
      profileMap[profile.userId.toString()] = profile;
    });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=all_users_report.pdf');
    doc.pipe(res);

    // Header
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Booking.Sudern - Complete Users Report', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(12)
       .font('Helvetica')
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' })
       .text(`Total Users: ${totalUsers}`, { align: 'center' })
       .moveDown(0.5);

    // User Statistics
    doc.fontSize(12)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('User Statistics', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000')
       .text(`👤 Tourists: ${roleCounts.tourist}`)
       .text(`🏨 Hotel Owners: ${roleCounts.hotelOwner}`)
       .text(`👨‍🏫 Guides: ${roleCounts.guide}`)
       .text(`🚗 Vehicle Owners: ${roleCounts.vehicleOwner}`)
       .text(`👑 Admins: ${roleCounts.admin}`)
       .moveDown(1);

    // Users List
    doc.fontSize(14)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Users List', { underline: true })
       .moveDown(0.5);

    users.forEach((user, index) => {
      if (index > 0 && index % 20 === 0) {
        doc.addPage();
        doc.fontSize(14)
           .font('Helvetica-Bold')
           .fillColor('#0D47A1')
           .text('Users List (Continued)', { underline: true })
           .moveDown(0.5);
      }

      const profile = profileMap[user._id.toString()];
      const approvalStatus = user.approvalStatus || 'N/A';
      let statusColor = '#000000';
      if (approvalStatus === 'approved') statusColor = '#2e7d32';
      if (approvalStatus === 'pending') statusColor = '#ed6c02';
      if (approvalStatus === 'rejected') statusColor = '#d32f2f';

      doc.fontSize(10)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text(`${index + 1}. ${user.name || user.displayName || 'N/A'}`, { continued: true })
         .font('Helvetica')
         .fillColor(statusColor)
         .text(` (${approvalStatus.toUpperCase()})`)
         .moveDown(0.2);
      
      doc.fontSize(8)
         .font('Helvetica')
         .fillColor('#666666')
         .text(`   📧 Email: ${user.email || 'N/A'} | Role: ${user.role?.toUpperCase() || 'N/A'} | Phone: ${user.phoneNumber || 'N/A'}`)
         .moveDown(0.1);
      
      if (profile) {
        doc.fontSize(8)
           .font('Helvetica')
           .fillColor('#666666')
           .text(`   📍 Location: ${profile.location || 'N/A'} | 📞 Personal: ${(profile.phoneNumbers || []).join(', ') || 'N/A'}`)
           .moveDown(0.1);
      }
      
      doc.fontSize(8)
         .font('Helvetica')
         .fillColor('#888888')
         .text(`   📅 Joined: ${new Date(user.createdAt).toLocaleDateString()}`)
         .moveDown(0.3);
    });

    doc.end();
    
  } catch (error) {
    console.error("Download all users error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};

// Generate Single User Details PDF
exports.downloadUserDetailsPDF = async (req, res) => {
  try {
    const { id } = req.params;
    console.log("Downloading user details PDF for:", id);

    const user = await User.findById(id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const profile = await ProviderProfile.findOne({ userId: user._id });
    
    // Get user's bookings based on role
    let hotelBookings = [];
    let guideBookings = [];
    let vehicleBookings = [];
    
    if (user.role === "tourist") {
      [hotelBookings, guideBookings, vehicleBookings] = await Promise.all([
        Booking.find({ touristId: user._id }).sort({ createdAt: -1 }),
        GuideBooking.find({ touristId: user._id }).sort({ createdAt: -1 }),
        VehicleBooking.find({ touristId: user._id }).sort({ createdAt: -1 })
      ]);
    } else if (user.role === "hotelOwner") {
      const hotels = await Hotel.find({ ownerId: user._id });
      const hotelIds = hotels.map(h => h._id);
      hotelBookings = await Booking.find({ hotelId: { $in: hotelIds } }).sort({ createdAt: -1 });
    } else if (user.role === "guide") {
      const guideProfile = await Guide.findOne({ guideId: user._id });
      if (guideProfile) {
        guideBookings = await GuideBooking.find({ guideProfileId: guideProfile._id }).sort({ createdAt: -1 });
      }
    } else if (user.role === "vehicleOwner") {
      const centers = await VehicleCenter.find({ ownerId: user._id });
      const centerIds = centers.map(c => c._id);
      vehicleBookings = await VehicleBooking.find({ centerId: { $in: centerIds } }).sort({ createdAt: -1 });
    }

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=user_${user._id}_details.pdf`);
    doc.pipe(res);

    // Header
    doc.fontSize(20)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('Booking.Sudern - User Details', { align: 'center' })
       .moveDown(0.5);
    
    doc.fontSize(12)
       .font('Helvetica')
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' })
       .moveDown(1);

    // User Basic Information
    doc.fontSize(14)
       .font('Helvetica-Bold')
       .fillColor('#0D47A1')
       .text('User Information', { underline: true })
       .moveDown(0.5);
    
    doc.fontSize(10)
       .font('Helvetica')
       .fillColor('#000000')
       .text(`Name: ${user.name || user.displayName || 'N/A'}`)
       .text(`Email: ${user.email || 'N/A'}`)
       .text(`Role: ${user.role?.toUpperCase() || 'N/A'}`)
       .text(`Phone: ${user.phoneNumber || 'N/A'}`)
       .text(`Approval Status: ${user.approvalStatus?.toUpperCase() || 'N/A'}`)
       .text(`Joined: ${new Date(user.createdAt).toLocaleDateString()}`)
       .moveDown(1);

    // Provider Profile (if exists)
    if (profile) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text('Provider Profile', { underline: true })
         .moveDown(0.5);
      
      doc.fontSize(10)
         .font('Helvetica')
         .fillColor('#000000')
         .text(`Full Name: ${profile.fullName || 'N/A'}`)
         .text(`NIC: ${profile.nic || 'N/A'}`)
         .text(`Age: ${profile.age || 'N/A'}`)
         .text(`Location: ${profile.location || 'N/A'}`)
         .text(`Personal Email: ${profile.personalEmail || 'N/A'}`)
         .text(`Phone Numbers: ${(profile.phoneNumbers || []).join(', ') || 'N/A'}`)
         .moveDown(1);
    }

    // Bookings Section
    const totalBookings = hotelBookings.length + guideBookings.length + vehicleBookings.length;
    
    if (totalBookings > 0) {
      doc.fontSize(14)
         .font('Helvetica-Bold')
         .fillColor('#0D47A1')
         .text(`Bookings (Total: ${totalBookings})`, { underline: true })
         .moveDown(0.5);
      
      // Hotel Bookings
      if (hotelBookings.length > 0) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('🏨 Hotel Bookings:')
           .moveDown(0.2);
        
        hotelBookings.forEach((booking, index) => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`${index + 1}. ${booking.bookingCode} - ${booking.hotelName} - ${booking.roomType} - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
             .moveDown(0.2);
        });
        doc.moveDown(0.5);
      }
      
      // Guide Bookings
      if (guideBookings.length > 0) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('👨‍🏫 Guide Bookings:')
           .moveDown(0.2);
        
        guideBookings.forEach((booking, index) => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`${index + 1}. ${booking.bookingCode} - ${booking.guideName} - ${booking.timeSlot} - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
             .moveDown(0.2);
        });
        doc.moveDown(0.5);
      }
      
      // Vehicle Bookings
      if (vehicleBookings.length > 0) {
        doc.fontSize(12)
           .font('Helvetica-Bold')
           .text('🚗 Vehicle Bookings:')
           .moveDown(0.2);
        
        vehicleBookings.forEach((booking, index) => {
          doc.fontSize(9)
             .font('Helvetica')
             .text(`${index + 1}. ${booking.bookingCode} - ${booking.vehicleName} - ${booking.quantity} vehicle(s) - Rs. ${booking.totalAmount?.toLocaleString()} - ${booking.status.toUpperCase()}`)
             .moveDown(0.2);
        });
      }
    } else {
      doc.fontSize(10)
         .font('Helvetica')
         .text('No bookings found for this user.');
    }

    doc.end();
    
  } catch (error) {
    console.error("Download user details error:", error);
    res.status(500).json({ message: "Error generating PDF", error: error.message });
  }
};