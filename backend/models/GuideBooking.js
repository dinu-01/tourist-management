// backend/models/GuideBooking.js
const mongoose = require("mongoose");

const guideBookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, required: true },
    
    // Who booked (Tourist)
    touristId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    touristName: { type: String, required: true },
    touristEmail: { type: String, required: true },
    touristPhone: { type: String, required: true },
    
    // Who is the guide
    guideId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    guideProfileId: { type: mongoose.Schema.Types.ObjectId, ref: "Guide", required: true },
    guideName: { type: String, required: true },
    
    // ✅ NEW: Date range instead of single date with time slot
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalDays: { type: Number, required: true, min: 1 },
    
    numberOfPeople: { type: Number, required: true, min: 1 },
    
    // Location
    meetingPoint: { type: String, required: true },
    destination: { type: String, required: true },
    
    // Pricing - Per Day basis
    pricePerDay: { type: Number, required: true, default: 0 },
    totalAmount: { type: Number, required: true, default: 0 },
    
    // Status
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed", "rejected"],
      default: "pending",
    },
    
    // Special requests
    specialRequests: { type: String, default: "" },
    
    // Languages requested
    languages: [{ type: String }],
    
    // Timestamps
    bookedAt: { type: Date, default: Date.now },
    confirmedAt: Date,
    cancelledAt: Date,
    completedAt: Date,
    rejectedAt: Date,
  },
  { timestamps: true }
);

// Index for faster queries
guideBookingSchema.index({ guideProfileId: 1, startDate: 1, endDate: 1 });
guideBookingSchema.index({ touristId: 1, status: 1 });
guideBookingSchema.index({ guideId: 1, status: 1 });

module.exports = mongoose.model("GuideBooking", guideBookingSchema);