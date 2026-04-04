// backend/controllers/adminController.js
const User = require("../models/User");
const ProviderProfile = require("../models/ProviderProfile");
const Hotel = require("../models/Hotel");
const Guide = require("../models/Guide");
const VehicleCenter = require("../models/VehicleCenter");
const Booking = require("../models/Booking");
const VehicleBooking = require("../models/VehicleBooking");
const GuideBooking = require("../models/GuideBooking");

// ============================================
// STATISTICS
// ============================================

exports.getUserStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const tourists = await User.countDocuments({ role: "tourist" });
    const hotelOwners = await User.countDocuments({ role: "hotelOwner" });
    const guides = await User.countDocuments({ role: "guide" });
    const vehicleOwners = await User.countDocuments({ role: "vehicleOwner" });
    const admins = await User.countDocuments({ role: "admin" });
    
    const pendingApprovals = await User.countDocuments({ 
      role: { $in: ["hotelOwner", "guide", "vehicleOwner"] },
      approvalStatus: "pending" 
    });
    
    const approvedProviders = await User.countDocuments({ 
      role: { $in: ["hotelOwner", "guide", "vehicleOwner"] },
      approvalStatus: "approved" 
    });
    
    const rejectedProviders = await User.countDocuments({ 
      role: { $in: ["hotelOwner", "guide", "vehicleOwner"] },
      approvalStatus: "rejected" 
    });
    
    res.json({
      totalUsers,
      tourists,
      hotelOwners,
      guides,
      vehicleOwners,
      admins,
      pendingApprovals,
      approvedProviders,
      rejectedProviders
    });
  } catch (e) {
    console.error("Get user stats error:", e);
    next(e);
  }
};

// ============================================
// PROVIDER MANAGEMENT (Approvals)
// ============================================

exports.getProviders = async (req, res, next) => {
  try {
    const status = req.query.status || "pending";

    const providers = await User.find({
      role: { $in: ["vehicleOwner", "guide", "hotelOwner"] },
      approvalStatus: status,
    }).select("-passwordHash");

    const result = await Promise.all(
      providers.map(async (u) => {
        const profile = await ProviderProfile.findOne({ userId: u._id });
        return { ...u.toObject(), profile };
      })
    );

    res.json(result);
  } catch (e) {
    console.error("Get providers error:", e);
    next(e);
  }
};

exports.approveProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(
      id,
      { approvalStatus: "approved" },
      { new: true }
    ).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User approved successfully", user });
  } catch (e) {
    next(e);
  }
};

exports.rejectProvider = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(
      id,
      { approvalStatus: "rejected" },
      { new: true }
    ).select("-passwordHash");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User rejected successfully", user });
  } catch (e) {
    next(e);
  }
};

// ============================================
// USER MANAGEMENT
// ============================================

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({})
      .select("-passwordHash")
      .sort({ createdAt: -1 });
    
    const result = await Promise.all(
      users.map(async (u) => {
        let profile = null;
        let detailedInfo = null;
        
        if (u.role === "hotelOwner") {
          const hotels = await Hotel.find({ ownerId: u._id });
          detailedInfo = { hotels, hotelCount: hotels.length };
          profile = await ProviderProfile.findOne({ userId: u._id });
        } else if (u.role === "guide") {
          const guideProfile = await Guide.findOne({ guideId: u._id });
          detailedInfo = guideProfile;
          profile = await ProviderProfile.findOne({ userId: u._id });
        } else if (u.role === "vehicleOwner") {
          const centers = await VehicleCenter.find({ ownerId: u._id });
          detailedInfo = { centers, centerCount: centers.length };
          profile = await ProviderProfile.findOne({ userId: u._id });
        } else if (u.role === "tourist") {
          const bookings = await Booking.find({ touristId: u._id });
          const vehicleBookings = await VehicleBooking.find({ touristId: u._id });
          const guideBookings = await GuideBooking.find({ touristId: u._id });
          detailedInfo = {
            totalBookings: bookings.length + vehicleBookings.length + guideBookings.length,
            hotelBookings: bookings.length,
            vehicleBookings: vehicleBookings.length,
            guideBookings: guideBookings.length,
            totalSpent: [...bookings, ...vehicleBookings, ...guideBookings].reduce((sum, b) => sum + (b.totalAmount || 0), 0)
          };
        }
        
        return { ...u.toObject(), profile, detailedInfo };
      })
    );
    
    res.json(result);
  } catch (e) {
    console.error("Get all users error:", e);
    next(e);
  }
};

exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select("-passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    let profile = null;
    let detailedInfo = null;
    
    if (user.role === "hotelOwner") {
      const hotels = await Hotel.find({ ownerId: user._id });
      detailedInfo = { hotels, hotelCount: hotels.length };
      profile = await ProviderProfile.findOne({ userId: user._id });
    } else if (user.role === "guide") {
      const guideProfile = await Guide.findOne({ guideId: user._id });
      detailedInfo = guideProfile;
      profile = await ProviderProfile.findOne({ userId: user._id });
    } else if (user.role === "vehicleOwner") {
      const centers = await VehicleCenter.find({ ownerId: user._id });
      detailedInfo = { centers, centerCount: centers.length };
      profile = await ProviderProfile.findOne({ userId: user._id });
    } else if (user.role === "tourist") {
      const hotelBookings = await Booking.find({ touristId: user._id }).populate('hotelId', 'hotelName').sort({ createdAt: -1 });
      const vehicleBookings = await VehicleBooking.find({ touristId: user._id }).populate('centerId', 'centerName').sort({ createdAt: -1 });
      const guideBookings = await GuideBooking.find({ touristId: user._id }).populate('guideId', 'displayName').sort({ createdAt: -1 });
      detailedInfo = {
        totalBookings: hotelBookings.length + vehicleBookings.length + guideBookings.length,
        totalSpent: [...hotelBookings, ...vehicleBookings, ...guideBookings].reduce((sum, b) => sum + (b.totalAmount || 0), 0),
        hotelBookings,
        vehicleBookings,
        guideBookings
      };
    }
    
    res.json({ ...user.toObject(), profile, detailedInfo });
  } catch (e) {
    console.error("Get user by ID error:", e);
    next(e);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own account" });
    }
    
    if (user.role === "hotelOwner") {
      const hotels = await Hotel.find({ ownerId: user._id });
      const hotelIds = hotels.map(h => h._id);
      await Booking.deleteMany({ hotelId: { $in: hotelIds } });
      await Hotel.deleteMany({ ownerId: user._id });
    } 
    else if (user.role === "guide") {
      await GuideBooking.deleteMany({ guideId: user._id });
      await Guide.deleteMany({ guideId: user._id });
    } 
    else if (user.role === "vehicleOwner") {
      await VehicleBooking.deleteMany({ userId: user._id });
      await VehicleCenter.deleteMany({ ownerId: user._id });
    }
    else if (user.role === "tourist") {
      await Booking.deleteMany({ touristId: user._id });
      await VehicleBooking.deleteMany({ touristId: user._id });
      await GuideBooking.deleteMany({ touristId: user._id });
    }
    
    await ProviderProfile.deleteOne({ userId: user._id });
    await User.findByIdAndDelete(id);
    
    res.json({ 
      message: `User "${user.email}" and all associated data deleted successfully`,
      deletedUser: { id: user._id, email: user.email, role: user.role }
    });
  } catch (e) {
    console.error("Delete user error:", e);
    next(e);
  }
};

exports.deleteMultipleUsers = async (req, res, next) => {
  try {
    const { userIds } = req.body;
    
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json({ message: "Please provide an array of user IDs" });
    }
    
    const filteredIds = userIds.filter(id => id.toString() !== req.user.id);
    
    if (filteredIds.length === 0) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }
    
    const deletedUsers = [];
    const errors = [];
    
    for (const id of filteredIds) {
      try {
        const user = await User.findById(id);
        if (user) {
          if (user.role === "hotelOwner") {
            await Hotel.deleteMany({ ownerId: user._id });
          } else if (user.role === "guide") {
            await Guide.deleteMany({ guideId: user._id });
          } else if (user.role === "vehicleOwner") {
            await VehicleCenter.deleteMany({ ownerId: user._id });
          }
          
          await ProviderProfile.deleteOne({ userId: user._id });
          await User.findByIdAndDelete(id);
          deletedUsers.push({ id, email: user.email, role: user.role });
        }
      } catch (err) {
        errors.push({ id, error: err.message });
      }
    }
    
    res.json({
      message: `${deletedUsers.length} users deleted successfully`,
      deletedUsers,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (e) {
    console.error("Bulk delete error:", e);
    next(e);
  }
};

// ============================================
// TOURIST MANAGEMENT (NEW)
// ============================================

exports.getAllTourists = async (req, res, next) => {
  try {
    const tourists = await User.find({ role: "tourist" })
      .select("-passwordHash")
      .sort({ createdAt: -1 });
    
    const touristsWithStats = await Promise.all(
      tourists.map(async (tourist) => {
        const hotelBookings = await Booking.find({ touristId: tourist._id });
        const vehicleBookings = await VehicleBooking.find({ touristId: tourist._id });
        const guideBookings = await GuideBooking.find({ touristId: tourist._id });
        
        const totalBookings = hotelBookings.length + vehicleBookings.length + guideBookings.length;
        const totalSpent = [...hotelBookings, ...vehicleBookings, ...guideBookings]
          .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
        
        return {
          ...tourist.toObject(),
          stats: {
            totalBookings,
            totalSpent,
            hotelBookings: hotelBookings.length,
            vehicleBookings: vehicleBookings.length,
            guideBookings: guideBookings.length
          }
        };
      })
    );
    
    res.json(touristsWithStats);
  } catch (e) {
    console.error("Get all tourists error:", e);
    next(e);
  }
};

exports.getTouristById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tourist = await User.findById(id).select("-passwordHash");
    
    if (!tourist || tourist.role !== "tourist") {
      return res.status(404).json({ message: "Tourist not found" });
    }
    
    const hotelBookings = await Booking.find({ touristId: tourist._id })
      .populate('hotelId', 'hotelName')
      .sort({ createdAt: -1 });
    
    const vehicleBookings = await VehicleBooking.find({ touristId: tourist._id })
      .populate('centerId', 'centerName')
      .sort({ createdAt: -1 });
    
    const guideBookings = await GuideBooking.find({ touristId: tourist._id })
      .populate('guideId', 'displayName')
      .sort({ createdAt: -1 });
    
    const totalSpent = [...hotelBookings, ...vehicleBookings, ...guideBookings]
      .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    
    res.json({
      ...tourist.toObject(),
      stats: {
        totalBookings: hotelBookings.length + vehicleBookings.length + guideBookings.length,
        totalSpent,
        hotelBookings,
        vehicleBookings,
        guideBookings
      }
    });
  } catch (e) {
    console.error("Get tourist by ID error:", e);
    next(e);
  }
};

// ============================================
// HOTEL MANAGEMENT
// ============================================

exports.getAllHotels = async (req, res, next) => {
  try {
    const hotels = await Hotel.find({})
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    const hotelsWithStats = await Promise.all(
      hotels.map(async (hotel) => {
        const bookings = await Booking.find({ hotelId: hotel._id });
        const totalBookings = bookings.length;
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
        const pendingBookings = bookings.filter(b => b.status === "pending").length;
        const confirmedBookings = bookings.filter(b => b.status === "confirmed").length;
        
        return {
          ...hotel.toObject(),
          stats: {
            totalBookings,
            totalRevenue,
            pendingBookings,
            confirmedBookings,
            roomCount: hotel.rooms?.length || 0
          }
        };
      })
    );
    
    res.json(hotelsWithStats);
  } catch (e) {
    console.error("Get all hotels error:", e);
    next(e);
  }
};

exports.getHotelById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findById(id)
      .populate('ownerId', 'name email phoneNumber');
    
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    
    const bookings = await Booking.find({ hotelId: hotel._id })
      .populate('touristId', 'name email')
      .sort({ createdAt: -1 });
    
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    
    res.json({
      ...hotel.toObject(),
      stats: {
        totalBookings,
        totalRevenue,
        recentBookings: bookings.slice(0, 10)
      }
    });
  } catch (e) {
    console.error("Get hotel by ID error:", e);
    next(e);
  }
};

exports.updateHotel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByIdAndUpdate(id, req.body, { new: true });
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    res.json(hotel);
  } catch (e) {
    console.error("Update hotel error:", e);
    next(e);
  }
};

exports.deleteHotel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hotel = await Hotel.findByIdAndDelete(id);
    if (!hotel) {
      return res.status(404).json({ message: "Hotel not found" });
    }
    await Booking.deleteMany({ hotelId: id });
    res.json({ message: "Hotel deleted successfully" });
  } catch (e) {
    console.error("Delete hotel error:", e);
    next(e);
  }
};

// ============================================
// GUIDE MANAGEMENT
// ============================================

exports.getAllGuides = async (req, res, next) => {
  try {
    const guides = await Guide.find({})
      .populate('guideId', 'name email')
      .sort({ createdAt: -1 });
    
    const guidesWithStats = await Promise.all(
      guides.map(async (guide) => {
        const bookings = await GuideBooking.find({ guideId: guide._id });
        const totalBookings = bookings.length;
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
        
        return {
          ...guide.toObject(),
          stats: {
            totalBookings,
            totalRevenue,
            completedTours: bookings.filter(b => b.status === "completed").length
          }
        };
      })
    );
    
    res.json(guidesWithStats);
  } catch (e) {
    console.error("Get all guides error:", e);
    next(e);
  }
};

exports.getGuideById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const guide = await Guide.findById(id)
      .populate('guideId', 'name email phoneNumber');
    
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    
    const bookings = await GuideBooking.find({ guideId: guide._id })
      .populate('touristId', 'name email')
      .sort({ createdAt: -1 });
    
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    
    res.json({
      ...guide.toObject(),
      stats: {
        totalBookings,
        totalRevenue,
        recentBookings: bookings.slice(0, 10)
      }
    });
  } catch (e) {
    console.error("Get guide by ID error:", e);
    next(e);
  }
};

exports.updateGuide = async (req, res, next) => {
  try {
    const { id } = req.params;
    const guide = await Guide.findByIdAndUpdate(id, req.body, { new: true });
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    res.json(guide);
  } catch (e) {
    console.error("Update guide error:", e);
    next(e);
  }
};

exports.deleteGuide = async (req, res, next) => {
  try {
    const { id } = req.params;
    const guide = await Guide.findByIdAndDelete(id);
    if (!guide) {
      return res.status(404).json({ message: "Guide not found" });
    }
    await GuideBooking.deleteMany({ guideId: id });
    res.json({ message: "Guide deleted successfully" });
  } catch (e) {
    console.error("Delete guide error:", e);
    next(e);
  }
};

// ============================================
// VEHICLE CENTER MANAGEMENT
// ============================================

exports.getAllVehicleCenters = async (req, res, next) => {
  try {
    const centers = await VehicleCenter.find({})
      .populate('ownerId', 'name email')
      .sort({ createdAt: -1 });
    
    const centersWithStats = await Promise.all(
      centers.map(async (center) => {
        const bookings = await VehicleBooking.find({ centerId: center._id });
        const totalBookings = bookings.length;
        const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
        
        return {
          ...center.toObject(),
          stats: {
            totalBookings,
            totalRevenue,
            vehicleCount: center.vehicles?.length || 0
          }
        };
      })
    );
    
    res.json(centersWithStats);
  } catch (e) {
    console.error("Get all vehicle centers error:", e);
    next(e);
  }
};

exports.getVehicleCenterById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const center = await VehicleCenter.findById(id)
      .populate('ownerId', 'name email phoneNumber');
    
    if (!center) {
      return res.status(404).json({ message: "Vehicle center not found" });
    }
    
    const bookings = await VehicleBooking.find({ centerId: center._id })
      .populate('touristId', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      ...center.toObject(),
      stats: {
        totalBookings: bookings.length,
        recentBookings: bookings.slice(0, 10)
      }
    });
  } catch (e) {
    console.error("Get vehicle center by ID error:", e);
    next(e);
  }
};

exports.updateVehicleCenter = async (req, res, next) => {
  try {
    const { id } = req.params;
    const center = await VehicleCenter.findByIdAndUpdate(id, req.body, { new: true });
    if (!center) {
      return res.status(404).json({ message: "Vehicle center not found" });
    }
    res.json(center);
  } catch (e) {
    console.error("Update vehicle center error:", e);
    next(e);
  }
};

exports.deleteVehicleCenter = async (req, res, next) => {
  try {
    const { id } = req.params;
    const center = await VehicleCenter.findByIdAndDelete(id);
    if (!center) {
      return res.status(404).json({ message: "Vehicle center not found" });
    }
    await VehicleBooking.deleteMany({ centerId: id });
    res.json({ message: "Vehicle center deleted successfully" });
  } catch (e) {
    console.error("Delete vehicle center error:", e);
    next(e);
  }
};