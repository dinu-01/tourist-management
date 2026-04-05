// backend/controllers/feedbackController.js
const Feedback = require("../models/Feedback");
const Booking = require("../models/Booking");
const VehicleBooking = require("../models/VehicleBooking");
const GuideBooking = require("../models/GuideBooking");
const Hotel = require("../models/Hotel");
const Guide = require("../models/Guide");
const VehicleCenter = require("../models/VehicleCenter");

// ============================================
// HELPER FUNCTIONS
// ============================================

async function updateProviderRating(providerId, providerType) {
  try {
    const feedbacks = await Feedback.find({ 
      providerId, 
      providerType, 
      isVisible: true,
      isVerified: true 
    });
    
    const averageRating = feedbacks.reduce((sum, f) => sum + f.rating, 0) / (feedbacks.length || 1);
    
    if (providerType === "hotel") {
      await Hotel.findByIdAndUpdate(providerId, { 
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: feedbacks.length 
      });
    } else if (providerType === "guide") {
      await Guide.findByIdAndUpdate(providerId, { 
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: feedbacks.length 
      });
    } else if (providerType === "vehicleCenter") {
      await VehicleCenter.findByIdAndUpdate(providerId, { 
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: feedbacks.length 
      });
    }
  } catch (error) {
    console.error("Update provider rating error:", error);
  }
}

// ============================================
// TOURIST CONTROLLERS
// ============================================

// ✅ Create feedback for ANY booking (no status check)
const createFeedback = async (req, res, next) => {
  try {
    const { bookingId, bookingType, rating, title, comment, providerId, providerType, providerName } = req.body;
    
    // Validate required fields
    if (!bookingId || !bookingType || !rating || !title || !comment || !providerId || !providerType || !providerName) {
      return res.status(400).json({ 
        success: false,
        message: "Missing required fields: bookingId, bookingType, rating, title, comment, providerId, providerType, providerName" 
      });
    }
    
    // Check if booking exists and belongs to tourist (ANY status - no completion required)
    let booking;
    if (bookingType === "hotel") {
      booking = await Booking.findOne({ _id: bookingId, touristId: req.user.id });
    } else if (bookingType === "vehicle") {
      booking = await VehicleBooking.findOne({ _id: bookingId, touristId: req.user.id });
    } else if (bookingType === "guide") {
      booking = await GuideBooking.findOne({ _id: bookingId, touristId: req.user.id });
    } else {
      return res.status(400).json({ 
        success: false,
        message: "Invalid booking type" 
      });
    }
    
    if (!booking) {
      return res.status(404).json({ 
        success: false,
        message: "Booking not found" 
      });
    }
    
    // Check if feedback already exists for this booking
    const existingFeedback = await Feedback.findOne({ bookingId, bookingType });
    if (existingFeedback) {
      return res.status(400).json({ 
        success: false,
        message: "You have already submitted feedback for this booking" 
      });
    }
    
    // Validate rating
    const numRating = Number(rating);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ 
        success: false,
        message: "Rating must be between 1 and 5" 
      });
    }
    
    // Get user details safely with fallbacks
    const touristName = req.user.name || req.user.displayName || req.user.fullName || req.user.username || "Tourist";
    const touristEmail = req.user.email || req.user.userEmail || `${req.user.id}@user.com`;
    
    const feedback = new Feedback({
      touristId: req.user.id,
      touristName: touristName,
      touristEmail: touristEmail,
      providerId,
      providerType,
      providerName,
      bookingId,
      bookingType,
      rating: numRating,
      title: title.trim(),
      comment: comment.trim(),
      isVisible: true,
      isVerified: false,
    });
    
    await feedback.save();
    
    // Update provider's average rating
    await updateProviderRating(providerId, providerType);
    
    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully. It will be visible after admin verification.",
      feedback
    });
  } catch (error) {
    console.error("Create feedback error:", error);
    next(error);
  }
};

// ✅ Get tourist's own feedback
const getMyFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ touristId: req.user.id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      feedback: feedback || [],
      count: feedback.length
    });
  } catch (error) {
    console.error("Get my feedback error:", error);
    next(error);
  }
};

// ✅ Update tourist's own feedback
const updateFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, title, comment } = req.body;
    
    const feedback = await Feedback.findOne({ _id: id, touristId: req.user.id });
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    // Check if feedback is older than 7 days
    const daysOld = (Date.now() - new Date(feedback.createdAt)) / (1000 * 60 * 60 * 24);
    if (daysOld > 7) {
      return res.status(400).json({ 
        success: false,
        message: "Feedback can only be edited within 7 days" 
      });
    }
    
    if (rating) {
      const numRating = Number(rating);
      if (numRating >= 1 && numRating <= 5) feedback.rating = numRating;
    }
    if (title) feedback.title = title.trim();
    if (comment) feedback.comment = comment.trim();
    
    // Reset verification status when edited
    feedback.isVerified = false;
    
    await feedback.save();
    
    // Update provider's average rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: "Feedback updated successfully", 
      feedback 
    });
  } catch (error) {
    console.error("Update feedback error:", error);
    next(error);
  }
};

// ✅ Delete tourist's own feedback
const deleteMyFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const feedback = await Feedback.findOneAndDelete({ _id: id, touristId: req.user.id });
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    // Update provider's average rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: "Feedback deleted successfully" 
    });
  } catch (error) {
    console.error("Delete feedback error:", error);
    next(error);
  }
};

// ============================================
// PROVIDER CONTROLLERS (View their feedback)
// ============================================

// ✅ Get feedback for provider's services
const getProviderFeedback = async (req, res, next) => {
  try {
    const { providerId, providerType } = req.params;
    
    // Verify ownership
    let isOwner = false;
    if (providerType === "hotel") {
      const hotel = await Hotel.findById(providerId);
      if (hotel && hotel.ownerId && hotel.ownerId.toString() === req.user.id) isOwner = true;
    } else if (providerType === "guide") {
      const guide = await Guide.findById(providerId);
      if (guide && guide.guideId && guide.guideId.toString() === req.user.id) isOwner = true;
    } else if (providerType === "vehicleCenter") {
      const center = await VehicleCenter.findById(providerId);
      if (center && center.ownerId && center.ownerId.toString() === req.user.id) isOwner = true;
    }
    
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ 
        success: false,
        message: "Unauthorized to view these feedbacks" 
      });
    }
    
    const feedback = await Feedback.find({ providerId, providerType, isVisible: true })
      .sort({ createdAt: -1 });
    
    const stats = {
      total: feedback.length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1),
      ratingDistribution: {
        5: feedback.filter(f => f.rating === 5).length,
        4: feedback.filter(f => f.rating === 4).length,
        3: feedback.filter(f => f.rating === 3).length,
        2: feedback.filter(f => f.rating === 2).length,
        1: feedback.filter(f => f.rating === 1).length,
      }
    };
    
    res.json({ 
      success: true,
      feedback, 
      stats 
    });
  } catch (error) {
    console.error("Get provider feedback error:", error);
    next(error);
  }
};

// ============================================
// PUBLIC CONTROLLERS (View feedback for any provider)
// ============================================

// ✅ Get public feedback for a provider (shown on provider page)
const getPublicFeedback = async (req, res, next) => {
  try {
    const { providerId, providerType } = req.params;
    
    const feedback = await Feedback.find({ 
      providerId, 
      providerType, 
      isVisible: true,
      isVerified: true 
    })
      .sort({ createdAt: -1 })
      .limit(20);
    
    const stats = {
      total: feedback.length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1),
    };
    
    res.json({ 
      success: true,
      feedback, 
      stats 
    });
  } catch (error) {
    console.error("Get public feedback error:", error);
    next(error);
  }
};

// ✅ Get recent public feedback for dashboard
const getRecentPublicFeedback = async (req, res, next) => {
  try {
    const { limit = 10, minRating, providerType } = req.query;
    
    let query = { 
      isVisible: true, 
      isVerified: true 
    };
    
    if (minRating) {
      query.rating = { $gte: Number(minRating) };
    }
    
    if (providerType) {
      query.providerType = providerType;
    }
    
    const feedback = await Feedback.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .select('touristName providerName providerType rating title comment createdAt');
    
    // Get statistics
    const totalCount = await Feedback.countDocuments({ isVisible: true, isVerified: true });
    
    const averageRatingResult = await Feedback.aggregate([
      { $match: { isVisible: true, isVerified: true } },
      { $group: { _id: null, avg: { $avg: "$rating" } } }
    ]);
    
    const byProviderType = {
      hotel: await Feedback.countDocuments({ isVisible: true, isVerified: true, providerType: "hotel" }),
      guide: await Feedback.countDocuments({ isVisible: true, isVerified: true, providerType: "guide" }),
      vehicleCenter: await Feedback.countDocuments({ isVisible: true, isVerified: true, providerType: "vehicleCenter" }),
    };
    
    res.json({
      success: true,
      feedback,
      stats: {
        total: totalCount,
        averageRating: averageRatingResult[0]?.avg || 0,
        byProviderType
      }
    });
  } catch (error) {
    console.error("Get recent public feedback error:", error);
    next(error);
  }
};

// ============================================
// ADMIN CONTROLLERS
// ============================================

// ✅ Get all feedback (admin)
const getAllFeedback = async (req, res, next) => {
  try {
    const { status, providerType, minRating, search } = req.query;
    
    let query = {};
    if (status === "pending") query.isVerified = false;
    if (status === "verified") query.isVerified = true;
    if (providerType) query.providerType = providerType;
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (search) {
      query.$or = [
        { providerName: { $regex: search, $options: 'i' } },
        { touristName: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { comment: { $regex: search, $options: 'i' } }
      ];
    }
    
    const feedback = await Feedback.find(query)
      .populate('touristId', 'name email')
      .sort({ createdAt: -1 });
    
    // Calculate statistics
    const stats = {
      total: feedback.length,
      pending: feedback.filter(f => !f.isVerified).length,
      verified: feedback.filter(f => f.isVerified).length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1),
      byProviderType: {
        hotel: feedback.filter(f => f.providerType === "hotel").length,
        guide: feedback.filter(f => f.providerType === "guide").length,
        vehicleCenter: feedback.filter(f => f.providerType === "vehicleCenter").length,
      }
    };
    
    res.json({ 
      success: true,
      feedback, 
      stats 
    });
  } catch (error) {
    console.error("Get all feedback error:", error);
    next(error);
  }
};

// ✅ Get single feedback by ID (admin)
const getFeedbackById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const feedback = await Feedback.findById(id)
      .populate('touristId', 'name email');
    
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    res.json({ 
      success: true,
      feedback 
    });
  } catch (error) {
    console.error("Get feedback by ID error:", error);
    next(error);
  }
};

// ✅ Verify feedback (admin)
const verifyFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { adminResponse } = req.body;
    
    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    feedback.isVerified = true;
    if (adminResponse) {
      feedback.adminResponse = adminResponse.trim();
      feedback.respondedAt = new Date();
    }
    
    await feedback.save();
    
    // Update provider rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: "Feedback verified successfully", 
      feedback 
    });
  } catch (error) {
    console.error("Verify feedback error:", error);
    next(error);
  }
};

// ✅ Hide/Show feedback (admin)
const toggleFeedbackVisibility = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    feedback.isVisible = !feedback.isVisible;
    await feedback.save();
    
    // Update provider rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: `Feedback ${feedback.isVisible ? "visible" : "hidden"}`, 
      feedback 
    });
  } catch (error) {
    console.error("Toggle feedback visibility error:", error);
    next(error);
  }
};

// ✅ Delete feedback (admin)
const deleteFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const feedback = await Feedback.findByIdAndDelete(id);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    // Update provider rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: "Feedback deleted successfully" 
    });
  } catch (error) {
    console.error("Delete feedback error:", error);
    next(error);
  }
};

// ✅ Bulk delete feedback (admin)
const bulkDeleteFeedback = async (req, res, next) => {
  try {
    const { feedbackIds } = req.body;
    
    if (!feedbackIds || !Array.isArray(feedbackIds) || feedbackIds.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "Please provide an array of feedback IDs" 
      });
    }
    
    const deletedFeedbacks = [];
    const errors = [];
    
    for (const id of feedbackIds) {
      try {
        const feedback = await Feedback.findByIdAndDelete(id);
        if (feedback) {
          await updateProviderRating(feedback.providerId, feedback.providerType);
          deletedFeedbacks.push({ id, providerName: feedback.providerName });
        }
      } catch (err) {
        errors.push({ id, error: err.message });
      }
    }
    
    res.json({
      success: true,
      message: `${deletedFeedbacks.length} feedback entries deleted successfully`,
      deletedFeedbacks,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error("Bulk delete feedback error:", error);
    next(error);
  }
};

// ✅ Bulk verify feedback (admin)
const bulkVerifyFeedback = async (req, res, next) => {
  try {
    const { feedbackIds } = req.body;
    
    if (!feedbackIds || !Array.isArray(feedbackIds) || feedbackIds.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "Please provide an array of feedback IDs" 
      });
    }
    
    const verifiedFeedbacks = [];
    const errors = [];
    
    for (const id of feedbackIds) {
      try {
        const feedback = await Feedback.findById(id);
        if (feedback) {
          feedback.isVerified = true;
          await feedback.save();
          await updateProviderRating(feedback.providerId, feedback.providerType);
          verifiedFeedbacks.push({ id, providerName: feedback.providerName });
        }
      } catch (err) {
        errors.push({ id, error: err.message });
      }
    }
    
    res.json({
      success: true,
      message: `${verifiedFeedbacks.length} feedback entries verified successfully`,
      verifiedFeedbacks,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error("Bulk verify feedback error:", error);
    next(error);
  }
};

// ✅ Bulk hide feedback (admin)
const bulkHideFeedback = async (req, res, next) => {
  try {
    const { feedbackIds } = req.body;
    
    if (!feedbackIds || !Array.isArray(feedbackIds) || feedbackIds.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "Please provide an array of feedback IDs" 
      });
    }
    
    const hiddenFeedbacks = [];
    const errors = [];
    
    for (const id of feedbackIds) {
      try {
        const feedback = await Feedback.findById(id);
        if (feedback) {
          feedback.isVisible = false;
          await feedback.save();
          await updateProviderRating(feedback.providerId, feedback.providerType);
          hiddenFeedbacks.push({ id, providerName: feedback.providerName });
        }
      } catch (err) {
        errors.push({ id, error: err.message });
      }
    }
    
    res.json({
      success: true,
      message: `${hiddenFeedbacks.length} feedback entries hidden successfully`,
      hiddenFeedbacks,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error("Bulk hide feedback error:", error);
    next(error);
  }
};

// ✅ Get feedback statistics (admin dashboard)
const getFeedbackStats = async (req, res, next) => {
  try {
    const totalFeedback = await Feedback.countDocuments();
    const pendingVerification = await Feedback.countDocuments({ isVerified: false });
    const verified = await Feedback.countDocuments({ isVerified: true });
    const visible = await Feedback.countDocuments({ isVisible: true });
    const hidden = await Feedback.countDocuments({ isVisible: false });
    
    const averageRating = await Feedback.aggregate([
      { $match: { isVerified: true, isVisible: true } },
      { $group: { _id: null, avgRating: { $avg: "$rating" } } }
    ]);
    
    const ratingsByProviderType = await Feedback.aggregate([
      { $match: { isVerified: true, isVisible: true } },
      { $group: { 
          _id: "$providerType", 
          averageRating: { $avg: "$rating" },
          count: { $sum: 1 }
        } 
      }
    ]);
    
    res.json({
      success: true,
      totalFeedback,
      pendingVerification,
      verified,
      visible,
      hidden,
      overallAverageRating: averageRating[0]?.avgRating || 0,
      ratingsByProviderType
    });
  } catch (error) {
    console.error("Get feedback stats error:", error);
    next(error);
  }
};

// ✅ Get daily feedback report (admin)
const getDailyFeedbackReport = async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));
    
    const feedback = await Feedback.find({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    }).sort({ createdAt: -1 });
    
    const stats = {
      total: feedback.length,
      verified: feedback.filter(f => f.isVerified).length,
      pending: feedback.filter(f => !f.isVerified).length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1),
      byProviderType: {
        hotel: feedback.filter(f => f.providerType === "hotel").length,
        guide: feedback.filter(f => f.providerType === "guide").length,
        vehicleCenter: feedback.filter(f => f.providerType === "vehicleCenter").length,
      }
    };
    
    res.json({
      success: true,
      date: startOfDay,
      stats,
      feedback
    });
  } catch (error) {
    console.error("Get daily feedback report error:", error);
    next(error);
  }
};

// ✅ Get monthly feedback report (admin)
const getMonthlyFeedbackReport = async (req, res, next) => {
  try {
    const { year, month } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();
    const targetMonth = parseInt(month) || new Date().getMonth() + 1;
    
    const startDate = new Date(targetYear, targetMonth - 1, 1);
    const endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
    
    const feedback = await Feedback.find({
      createdAt: { $gte: startDate, $lte: endDate }
    }).sort({ createdAt: -1 });
    
    // Group by day
    const dailyData = {};
    feedback.forEach(f => {
      const day = f.createdAt.getDate();
      if (!dailyData[day]) {
        dailyData[day] = { count: 0, totalRating: 0 };
      }
      dailyData[day].count++;
      dailyData[day].totalRating += f.rating;
    });
    
    const dailyBreakdown = Object.entries(dailyData).map(([day, data]) => ({
      day: parseInt(day),
      count: data.count,
      averageRating: data.totalRating / data.count
    }));
    
    const stats = {
      total: feedback.length,
      verified: feedback.filter(f => f.isVerified).length,
      pending: feedback.filter(f => !f.isVerified).length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / (feedback.length || 1),
      dailyBreakdown
    };
    
    res.json({
      success: true,
      year: targetYear,
      month: targetMonth,
      stats,
      feedback
    });
  } catch (error) {
    console.error("Get monthly feedback report error:", error);
    next(error);
  }
};

// ✅ Get provider feedback report (admin)
const getProviderFeedbackReport = async (req, res, next) => {
  try {
    const { providerId } = req.params;
    
    const feedback = await Feedback.find({ providerId })
      .sort({ createdAt: -1 });
    
    if (feedback.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: "No feedback found for this provider" 
      });
    }
    
    const stats = {
      providerId,
      providerName: feedback[0].providerName,
      providerType: feedback[0].providerType,
      totalReviews: feedback.length,
      averageRating: feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length,
      verifiedReviews: feedback.filter(f => f.isVerified).length,
      pendingReviews: feedback.filter(f => !f.isVerified).length,
      ratingDistribution: {
        5: feedback.filter(f => f.rating === 5).length,
        4: feedback.filter(f => f.rating === 4).length,
        3: feedback.filter(f => f.rating === 3).length,
        2: feedback.filter(f => f.rating === 2).length,
        1: feedback.filter(f => f.rating === 1).length,
      },
      recentFeedback: feedback.slice(0, 10)
    };
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error("Get provider feedback report error:", error);
    next(error);
  }
};

// ============================================
// EDIT HISTORY CONTROLLERS
// ============================================

// ✅ Get feedback edit history (admin)
const getFeedbackEditHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    res.json({
      success: true,
      current: feedback,
      history: feedback.editHistory || []
    });
  } catch (error) {
    console.error("Get feedback edit history error:", error);
    next(error);
  }
};

// ✅ Revert feedback to previous version (admin)
const revertFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { versionNumber } = req.body;
    
    const feedback = await Feedback.findById(id);
    if (!feedback) {
      return res.status(404).json({ 
        success: false,
        message: "Feedback not found" 
      });
    }
    
    if (!feedback.editHistory || feedback.editHistory.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: "No edit history available" 
      });
    }
    
    const versionToRevert = feedback.editHistory.find(v => v.version === versionNumber);
    if (!versionToRevert) {
      return res.status(404).json({ 
        success: false,
        message: "Version not found" 
      });
    }
    
    // Revert to the selected version
    feedback.rating = versionToRevert.rating;
    feedback.title = versionToRevert.title;
    feedback.comment = versionToRevert.comment;
    feedback.isVerified = false; // Reset verification status
    
    await feedback.save();
    
    // Update provider rating
    await updateProviderRating(feedback.providerId, feedback.providerType);
    
    res.json({ 
      success: true,
      message: `Feedback reverted to version ${versionNumber} successfully`, 
      feedback 
    });
  } catch (error) {
    console.error("Revert feedback error:", error);
    next(error);
  }
};

// ============================================
module.exports = {
  createFeedback,
  getMyFeedback,
  updateFeedback,
  deleteMyFeedback,
  getProviderFeedback,
  getPublicFeedback,
  getRecentPublicFeedback,
  getAllFeedback,
  getFeedbackById,
  verifyFeedback,
  toggleFeedbackVisibility,
  deleteFeedback,
  getFeedbackStats,
  getFeedbackEditHistory,
  revertFeedback,
  bulkDeleteFeedback,
  bulkVerifyFeedback,
  bulkHideFeedback,
  getDailyFeedbackReport,
  getMonthlyFeedbackReport,
  getProviderFeedbackReport,
};